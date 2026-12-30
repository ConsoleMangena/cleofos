<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SurveyJobUpdate extends Model
{
    protected $fillable = [
        'survey_job_id',
        'status',
        'note',
    ];

    public function surveyJob(): BelongsTo
    {
        return $this->belongsTo(SurveyJob::class);
    }
}
