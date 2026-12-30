<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SurveyJob extends Model
{
    public const STATUSES = [
        'received',
        'scheduled',
        'processing',
        'declaration_ready',
        'completed',
    ];

    protected $fillable = [
        'reference',
        'title',
        'client_name',
        'client_email',
        'client_phone',
        'service',
        'district',
        'coordinates',
        'status',
        'field_date',
        'due_date',
        'document_path',
        'document_name',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'field_date' => 'date:Y-m-d',
            'due_date' => 'date:Y-m-d',
        ];
    }

    public function updates(): HasMany
    {
        return $this->hasMany(SurveyJobUpdate::class)->latest();
    }

    public static function nextReference(): string
    {
        $year = now()->format('Y');
        $prefix = "CLF-{$year}-";
        $latest = static::where('reference', 'like', "{$prefix}%")
            ->orderByDesc('id')
            ->value('reference');

        $next = 1;
        if ($latest && preg_match('/(\d+)$/', $latest, $matches)) {
            $next = ((int) $matches[1]) + 1;
        }

        return sprintf('%s%03d', $prefix, $next);
    }
}
