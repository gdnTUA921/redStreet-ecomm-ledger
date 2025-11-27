<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    protected $table = 'audit_logs';

    protected $fillable = [
        'user_id',
        'action',
        'ip',
        'details',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
