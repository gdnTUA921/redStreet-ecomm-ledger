<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Contracts\Queue\ShouldQueue;

use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\View;
use Maatwebsite\Excel\Facades\Excel;

use App\Models\{Order, ReportJob, User};
use App\Exports\OrdersExport;
use App\Notifications\ReportCompletedNotification;

use Spatie\Browsershot\Browsershot;
use App\Helpers\ReportPdf;
use Throwable;

class ExportReportJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $tries = 1;
    public $timeout = 0;

    protected $filters;
    protected $format;
    protected $userId;

    public function __construct($filters, $format, $userId)
    {
        $this->filters = $filters;
        $this->format  = $format;
        $this->userId  = $userId;
    }

    public function handle()
    {
        Storage::disk('public')->makeDirectory('exports');

        // ---------------------------------------------------
        // BUILD QUERY
        // ---------------------------------------------------
        $query = Order::with(['customer.region'])
            ->when($this->filters['region_id'] ?? null, fn($q, $v) =>
                $q->whereHas('customer', fn($c) => $c->where('region_id', $v))
            )
            ->when($this->filters['date_from'] ?? null, fn($q, $v) =>
                $q->whereDate('order_date', '>=', $v)
            )
            ->when($this->filters['date_to'] ?? null, fn($q, $v) =>
                $q->whereDate('order_date', '<=', $v)
            )
            ->when($this->filters['status'] ?? null, fn($q, $v) =>
                $q->where('status', $v)
            )
            ->orderBy('id', 'asc');


        // ---------------------------------------------------
        // CREATE JOB RECORD
        // ---------------------------------------------------
        $job = ReportJob::create([
            'user_id'    => $this->userId,
            'type'       => $this->format,
            'filters'    => json_encode($this->filters),
            'status'     => 'Running',
            'percent'    => 0,
            'started_at' => now(),
        ]);


        try {
            $total = $query->count();
            $job->update(['total_rows' => $total]);

            $fileName    = 'report_' . now()->format('Ymd_His') . '.' . $this->format;
            $storagePath = "exports/{$fileName}";


            // ---------------------------------------------------
            // EXPORT XLSX
            // ---------------------------------------------------
            if ($this->format === "xlsx") {

                $XLSX_LIMIT = 100000;
                if ($total > $XLSX_LIMIT) {
                    return $this->exportCsvFallback($query, $job, $total, $storagePath);
                }

                $orders = $query->with(['customer.region'])->get();

                Excel::store(
                    new OrdersExport($orders, $this->filters),
                    $storagePath,
                    "public"
                );

                $downloadUrl = asset("storage/exports/{$fileName}");

                $job->update([
                    'processed_rows' => $orders->count(),
                    'percent'        => 100,
                    'status'         => 'Done',
                    'finished_at'    => now(),
                    'file_path'      => "public/{$storagePath}",
                    'download_url'   => $downloadUrl,
                ]);

                $this->notifyUser($storagePath);
                return;
            }


            // ---------------------------------------------------
            // EXPORT PDF (Pretty or Fast)
            // ---------------------------------------------------
            $SAFE_LIMIT = 5000;

            if ($total <= $SAFE_LIMIT) {
                $this->exportPrettyPdf($query, $job, $total, $storagePath);
            } else {
                $this->exportWithFastPdf($query, $job, $total, $storagePath);
            }

            $downloadUrl = asset("storage/exports/{$fileName}");

            $job->update([
                'status'      => 'Done',
                'percent'     => 100,
                'finished_at' => now(),
                'file_path'   => "public/{$storagePath}",
                'download_url'=> $downloadUrl,
            ]);

            $this->notifyUser($storagePath);

        } catch (Throwable $e) {

            $job->update([
                'status'      => 'Failed',
                'error'       => $e->getMessage(),
                'finished_at' => now(),
            ]);

            throw $e;
        }
    }

    // ---------------------------------------------------
    // CSV FALLBACK FOR BIG DATA
    // ---------------------------------------------------
    private function exportCsvFallback($query, $job, $total, $oldStoragePath)
    {
        $csvFileName = str_replace('.xlsx', '.csv', basename($oldStoragePath));
        $csvRelative = "exports/{$csvFileName}";
        $fullCsvPath = storage_path("app/public/{$csvRelative}");

        Storage::disk('public')->makeDirectory('exports');

        $handle = fopen($fullCsvPath, 'w');
        fputcsv($handle, ['ID','Customer','Region','Date','Status','Total Amount']);

        $processed = 0;

        $query->chunk(5000, function ($chunk) use (&$processed, $total, $handle, $job) {
            foreach ($chunk as $o) {
                fputcsv($handle, [
                    $o->id,
                    $o->customer->name ?? "",
                    $o->customer->region->name ?? "",
                    $o->order_date,
                    ucfirst($o->status),
                    "₱" . number_format($o->total_amount, 2)
                ]);

                $processed++;
            }

            $job->update([
                'processed_rows' => $processed,
                'percent' => round(($processed / $total) * 100, 2)
            ]);
        });

        fclose($handle);

        $downloadUrl = asset("storage/exports/{$csvFileName}");

        $job->update([
            'status'      => 'Done',
            'percent'     => 100,
            'type'        => 'csv',
            'file_path'   => "public/{$csvRelative}",
            'finished_at' => now(),
            'download_url'=> $downloadUrl,
        ]);

        $this->notifyUser($csvRelative);
    }


    // ---------------------------------------------------
    // PRETTY PDF (Browsershot)
    // ---------------------------------------------------
    private function exportPrettyPdf($query, $job, $total, $storagePath)
    {
        $all = [];
        $count = 0;

        $query->chunk(1000, function ($chunk) use (&$all, $job, $total, &$count) {
            foreach ($chunk as $row) {
                $all[] = $row;
                $count++;
            }

            $job->update([
                'processed_rows' => $count,
                'percent'        => round(($count / $total) * 100, 2),
            ]);
        });

        $logoPath = public_path('redStreet.png');
        $logoBase64 = null;
        if (file_exists($logoPath)) {
            $mime = mime_content_type($logoPath);
            $logoBase64 = "data:$mime;base64," . base64_encode(file_get_contents($logoPath));
        }

        $html = View::make("reports.orders_full", [
            "orders"    => $all,
            "filters"   => $this->filters,
            "logoBase64"=> $logoBase64,
        ])->render();

        $headerHtml = View::make('reports.parts.header')->render();
        $footerHtml = View::make('reports.parts.footer')->render();

        // ⭐⭐ CRITICAL DOCKER FIX — noSandbox ⭐⭐
        Browsershot::html($html)
            ->noSandbox()   // <--- REQUIRED
            ->setOption('args', ['--no-sandbox', '--disable-setuid-sandbox']) // <--- DOUBLE SAFE
            ->showBackground()
            ->format("A4")
            ->margins(25, 10, 30, 10)
            ->showBrowserHeaderAndFooter()
            ->headerHtml($headerHtml)
            ->footerHtml($footerHtml)
            ->waitUntilNetworkIdle()
            ->savePdf(storage_path("app/public/{$storagePath}"));
    }


    // ---------------------------------------------------
    // FAST PDF (FPDF)
    // ---------------------------------------------------
    private function exportWithFastPdf($query, $job, $total, $storagePath)
    {
        $pdf = new ReportPdf();

        $pdf->filters = [
            'region_id' => $this->filters['region_id'] ?? null,
            'date_from' => $this->filters['date_from'] ?? null,
            'date_to'   => $this->filters['date_to']   ?? null,
            'status'    => $this->filters['status']    ?? null,
        ];

        $pdf->AliasNbPages();
        $pdf->SetAutoPageBreak(true, 20);

        $pdf->AddPage();
        $pdf->SetFont('Arial', '', 9);

        $wId     = 12;
        $wCust   = 40;
        $wRegion = 35;
        $wDate   = 42;
        $wStatus = 28;
        $wTotal  = 28;

        $rowFill = false;
        $count = 0;

        $query->chunk(2000, function ($chunk) use (
            $pdf, $job, $total, &$rowFill, &$count,
            $wId, $wCust, $wRegion, $wDate, $wStatus, $wTotal
        ) {

            foreach ($chunk as $o) {

                if ($pdf->GetY() > 260) {
                    $pdf->AddPage();
                }

                $pdf->SetFillColor($rowFill ? 245 : 255);

                $pdf->Cell($wId,     7, $o->id,                                1, 0, 'C', $rowFill);
                $pdf->Cell($wCust,   7, substr($o->customer->name, 0, 40),     1, 0, 'L', $rowFill);
                $pdf->Cell($wRegion, 7, $o->customer->region->name,            1, 0, 'L', $rowFill);
                $pdf->Cell($wDate,   7, $o->order_date,                        1, 0, 'C', $rowFill);
                $pdf->Cell($wStatus, 7, ucfirst($o->status),                   1, 0, 'C', $rowFill);
                $pdf->Cell($wTotal,  7, "Php " . number_format($o->total_amount, 2),
                            1, 1, 'R', $rowFill);

                $rowFill = !$rowFill;
                $count++;
            }

            $job->update([
                'processed_rows' => $count,
                'percent' => round(($count / $total) * 100, 2)
            ]);
        });

        $pdf->Output('F', storage_path("app/public/{$storagePath}"));
    }


    // ---------------------------------------------------
    // Notify User
    // ---------------------------------------------------
    private function notifyUser($path)
    {
        if ($user = User::find($this->userId)) {
            $user->notify(
                new ReportCompletedNotification($this->format, "public/{$path}")
            );
        }
    }
}
