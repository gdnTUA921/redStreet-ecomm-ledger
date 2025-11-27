<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ReportJob extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'type',          // pdf / xlsx
        'filters',       // json
        'status',        // Queued, Running, Done, Failed
        'file_path',
        'error',
        'percent',
        'processed_rows',
        'total_rows',
        'started_at',
        'finished_at',
    ];

    protected $casts = [
        'filters' => 'array',
        'started_at' => 'datetime',
        'finished_at' => 'datetime',
    ];

    // optional relationship
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
