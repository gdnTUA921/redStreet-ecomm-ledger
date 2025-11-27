<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use App\Models\{Order, ReportJob, ReportActivityLog};
use App\Jobs\ExportReportJob;
use App\Models\AuditLog;

class ReportController extends Controller
{
    public function preview(Request $request)
    {
        $query = Order::with(['customer.region'])
            ->when($request->region_id, fn($q, $v) =>
                $q->whereHas('customer', fn($c) => $c->where('region_id', $v))
            )
            ->when($request->date_from, fn($q, $v) =>
                $q->whereDate('order_date', '>=', $v)
            )
            ->when($request->date_to, fn($q, $v) =>
                $q->whereDate('order_date', '<=', $v)
            )
            ->when($request->status, fn($q, $v) =>
                $q->where('status', $v)
            );

        return response()->json($query->paginate(50));
    }

    public function export(Request $request)
    {
        $request->validate(['format' => 'required|in:pdf,xlsx']);

        $filters = $request->only(['region_id', 'date_from', 'date_to', 'status']);
        $userId = auth()->id();

        // Queue the export job
        ExportReportJob::dispatch($filters, $request->format, $userId);

        // Existing Activity Log
        ReportActivityLog::create([
            'user_id'    => $userId,
            'action'     => 'Queued Report Export (' . strtoupper($request->format) . ')',
            'target'     => 'ExportReportJob',
            'metadata'   => ['filters' => $filters],
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        // NEW — Audit Log (security log)
        AuditLog::create([
            'user_id' => $userId,
            'action'  => 'export',
            'ip'      => $request->ip(),
            'details' => 'User initiated report export: ' . strtoupper($request->format),
        ]);

        return response()->json([
            'message' => 'Report export successfully queued.',
            'format'  => $request->format,
            'filters' => $filters,
        ]);
    }


    public function status($id)
    {
        $job = ReportJob::find($id);

        if (!$job) {
            return response()->json(['error' => 'Report job not found'], 404);
        }

        $downloadUrl = null;

        if ($job->status === 'Done' && $job->file_path) {

            $relative = str_replace('public/', '', $job->file_path);

            if (Storage::disk('public')->exists($relative)) {

                // LOCAL STORAGE → asset() direct URL
                if (config('filesystems.default') === 'public' ||
                    config('filesystems.disks.public.driver') === 'local') {

                    $downloadUrl = asset("storage/{$relative}");

                } else {
                    // CLOUD STORAGE → Signed URL
                    $downloadUrl = Storage::disk('public')->temporaryUrl(
                        $relative,
                        now()->addMinutes(30)
                    );
                }
            }
        }

        return response()->json([
            'id'             => $job->id,
            'status'         => $job->status,
            'percent'        => $job->percent,
            'processed_rows' => $job->processed_rows,
            'total_rows'     => $job->total_rows,
            'error'          => $job->error,
            'download_url'   => $downloadUrl,
            'created_at'     => $job->created_at,
            'finished_at'    => $job->finished_at,
        ]);
    }
}
