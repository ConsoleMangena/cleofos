<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Enquiry extends Model
{
    public const STATUSES = ['new', 'quoted', 'won', 'closed'];

    protected $fillable = [
        'name',
        'email',
        'phone',
        'service',
        'district',
        'scale',
        'message',
        'attachment_path',
        'attachment_name',
        'status',
        'notes',
    ];
}
