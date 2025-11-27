<?php

namespace App\Jobs;

use App\Models\ImportJob;
use App\Models\Order;
use App\Models\User;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

use Illuminate\Support\Facades\DB;
use Throwable;

class ImportOrdersJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $timeout = 0;
    public $tries   = 1;

    protected int $importJobId;
    protected string $filePath;
    protected int $userId;

    public function __construct(int $importJobId, string $filePath, int $userId)
    {
        $this->importJobId = $importJobId;
        $this->filePath    = $filePath;
        $this->userId      = $userId;
    }

    public function handle(): void
    {
        $import = ImportJob::find($this->importJobId);
        if (! $import) return;

        // FIXED PATH → PRIVATE DISK
        $fullPath = storage_path("app/private/" . $this->filePath);

        if (! file_exists($fullPath)) {
            $import->update([
                'status' => 'Failed',
                'error'  => 'CSV file not found: ' . $this->filePath,
            ]);
            return;
        }

        $import->update(['status' => 'Running']);

        try {

            /** PASS 1: Count rows **/
            $total = 0;
            if (($handle = fopen($fullPath, 'r')) !== false) {
                fgetcsv($handle);
                while (($row = fgetcsv($handle)) !== false) {
                    if (! $this->rowIsEmpty($row)) $total++;
                }
                fclose($handle);
            }

            $import->update(['total_rows' => $total]);

            if ($total == 0) {
                $import->update(['status' => 'Done', 'percent' => 100]);
                return;
            }

            /** PASS 2: Import **/
            $processed = 0;
            $chunkSize = 1000;
            $buffer    = [];

            if (($handle = fopen($fullPath, 'r')) !== false) {
                $header = fgetcsv($handle);

                while (($row = fgetcsv($handle)) !== false) {
                    if ($this->rowIsEmpty($row)) continue;

                    $buffer[] = $this->mapRow($header, $row);

                    if (count($buffer) >= $chunkSize) {
                        $this->insertChunk($buffer);
                        $processed += count($buffer);
                        $buffer = [];

                        $import->update([
                            'processed_rows' => $processed,
                            'percent' => round(($processed / $total) * 100, 2)
                        ]);
                    }
                }

                if (count($buffer)) {
                    $this->insertChunk($buffer);
                    $processed += count($buffer);
                    $import->update([
                        'processed_rows' => $processed,
                        'percent' => round(($processed / $total) * 100, 2)
                    ]);
                }

                fclose($handle);
            }

            $import->update([
                'status' => 'Done',
                'percent' => 100,
                'finished_at' => now(),
            ]);

        } catch (Throwable $e) {

            $import->update([
                'status' => 'Failed',
                'error'  => $e->getMessage(),
            ]);

            throw $e;
        }
    }

    protected function mapRow(array $header, array $row): array
    {
        $data = array_combine($header, $row) ?: [];

        return [
            'customer_id'    => $data['customer_id'] ?? null,
            'order_date'     => $data['order_date'] ?? now()->format('Y-m-d'),
            'total_amount'   => isset($data['total_amount']) ? floatval($data['total_amount']) : 0,
            'status'         => $data['status'] ?? 'pending',
            'payment_method' => $data['payment_method'] ?? 'cash',
            'created_at'     => $data['created_at'] ?? now(),
            'updated_at'     => $data['updated_at'] ?? now(),
        ];
    }

    protected function insertChunk(array $records)
    {
        if (! empty($records)) {
            DB::table('orders')->insert($records);
        }
    }

    protected function rowIsEmpty(array $row): bool
    {
        foreach ($row as $value) {
            if (trim((string) $value) !== "") return false;
        }
        return true;
    }
}
