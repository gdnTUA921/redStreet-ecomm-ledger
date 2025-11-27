<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Order;
use App\Models\ImportJob;
use App\Jobs\ImportOrdersJob;
use App\Models\AuditLog;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $orders = Order::with(['customer.region', 'orderItems.product'])
            ->orderByDesc('order_date')
            ->paginate(20);

        return response()->json($orders);
    }

    public function import(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:csv,txt|max:102400',
        ]);

        $path = $request->file('file')->store('imports', 'local');

        $importJob = ImportJob::create([
            'user_id'         => auth()->id(),
            'file_path'       => $path,
            'status'          => 'Queued',
            'percent'         => 0,
            'total_rows'      => 0,
            'processed_rows'  => 0,
            'error'           => null,
        ]);

        ImportOrdersJob::dispatch(
            $importJob->id,
            $path,
            (int) auth()->id()
        );

        // NEW — Audit Log entry
        AuditLog::create([
            'user_id' => auth()->id(),
            'action'  => 'import',
            'ip'      => $request->ip(),
            'details' => 'User uploaded CSV for import: ' . $path,
        ]);

        return response()->json([
            'message' => 'Import queued successfully.',
            'job_id'  => $importJob->id,
            'file'    => $path,
        ]);
    }


    public function importStatus($id)
    {
        $job = ImportJob::find($id);

        if (! $job) {
            return response()->json(['error' => 'Import job not found'], 404);
        }

        return response()->json([
            'id'             => $job->id,
            'status'         => $job->status,
            'percent'        => $job->percent,
            'processed_rows' => $job->processed_rows,
            'total_rows'     => $job->total_rows,
            'error'          => $job->error,
            'created_at'     => $job->created_at,
            'finished_at'    => $job->finished_at,
        ]);
    }

}
