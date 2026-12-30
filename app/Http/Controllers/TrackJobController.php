<?php

namespace App\Http\Controllers;

use App\Models\SurveyJob;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TrackJobController extends Controller
{
    public function index(Request $request): Response
    {
        $prefillRef = trim($request->string('ref')->toString());

        return Inertia::render('track', [
            'job' => null,
            'downloadUrl' => null,
            'searched' => false,
            'lastQuery' => [
                'reference' => $prefillRef,
                'email' => '',
            ],
        ]);
    }

    public function lookup(Request $request): Response
    {
        $validated = $request->validate([
            'reference' => ['required', 'string', 'max:40'],
            'email' => ['required', 'email', 'max:160'],
        ]);

        $job = SurveyJob::with('updates')
            ->whereRaw('LOWER(reference) = ?', [strtolower(trim($validated['reference']))])
            ->whereRaw('LOWER(client_email) = ?', [strtolower(trim($validated['email']))])
            ->first();

        $downloadUrl = null;
        if ($job && $job->document_path && Storage::disk('local')->exists($job->document_path)) {
            $downloadUrl = URL::temporarySignedRoute(
                'track.download',
                now()->addMinutes(30),
                ['surveyJob' => $job->id],
            );
        }

        return Inertia::render('track', [
            'job' => $job ? [
                'reference' => $job->reference,
                'title' => $job->title,
                'service' => $job->service,
                'district' => $job->district,
                'coordinates' => $job->coordinates,
                'status' => $job->status,
                'field_date' => optional($job->field_date)->format('Y-m-d'),
                'due_date' => optional($job->due_date)->format('Y-m-d'),
                'document_name' => $job->document_name,
                'updated_at' => optional($job->updated_at)->toDateString(),
                'updates' => $job->updates->map(fn ($update) => [
                    'id' => $update->id,
                    'status' => $update->status,
                    'note' => $update->note,
                    'created_at' => optional($update->created_at)->format('d M Y, H:i'),
                ])->values(),
            ] : null,
            'downloadUrl' => $downloadUrl,
            'searched' => true,
            'lastQuery' => [
                'reference' => $validated['reference'],
                'email' => $validated['email'],
            ],
        ]);
    }

    public function download(SurveyJob $surveyJob): StreamedResponse
    {
        abort_unless($surveyJob->document_path && Storage::disk('local')->exists($surveyJob->document_path), 404);

        return Storage::disk('local')->download(
            $surveyJob->document_path,
            $surveyJob->document_name ?: basename($surveyJob->document_path),
        );
    }
}
