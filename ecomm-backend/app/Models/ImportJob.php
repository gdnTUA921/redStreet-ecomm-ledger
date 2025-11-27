<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ImportJob extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'file_path',
        'status',
        'total_rows',
        'processed_rows',
        'percent',
        'error',
    ];

    protected $casts = [
        'total_rows'     => 'integer',
        'processed_rows' => 'integer',
        'percent'        => 'float',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
