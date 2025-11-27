<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\ReportJob;
use App\Models\ImportJob;

class JobController extends Controller
{
    public function index()
    {
        $userId = auth()->id();

        // EXPORT JOBS
        $exportJobs = ReportJob::where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($job) {
                return [
                    'id'          => $job->id,
                    'job_type'    => 'export',
                    'type'        => strtoupper($job->type),
                    'status'      => strtolower($job->status),
                    'percent'     => $job->percent ?? 0,
                    'file_path'   => $job->file_path,
                    'created_at'  => $job->created_at,
                    'finished_at' => $job->finished_at,
                    'user_id'     => $job->user_id,
                ];
            });

        // IMPORT JOBS
        $importJobs = ImportJob::where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($job) {
                return [
                    'id'          => $job->id,
                    'job_type'    => 'import',
                    'type'        => 'IMPORT CSV',
                    'status'      => strtolower($job->status),
                    'percent'     => $job->percent ?? 0,
                    'file_path'   => null,
                    'created_at'  => $job->created_at,
                    'finished_at' => $job->finished_at,
                    'user_id'     => $job->user_id,
                ];
            });

        // FORCE collections on BOTH sides 🔥
        $exportJobs = collect($exportJobs);
        $importJobs = collect($importJobs);

        // NOW safe to merge
        $jobs = $importJobs
            ->merge($exportJobs)
            ->sortByDesc('created_at')
            ->values();

        return response()->json($jobs);
    }
}
