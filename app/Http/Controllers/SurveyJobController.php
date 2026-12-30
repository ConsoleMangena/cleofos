<?php

namespace App\Http\Controllers;

use App\Models\SurveyJob;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SurveyJobController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->string('status')->toString();
        $search = $request->string('search')->toString();

        $query = SurveyJob::query()->latest();

        if ($status && in_array($status, SurveyJob::STATUSES, true)) {
            $query->where('status', $status);
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('reference', 'like', "%{$search}%")
                    ->orWhere('title', 'like', "%{$search}%")
                    ->orWhere('client_name', 'like', "%{$search}%")
                    ->orWhere('client_email', 'like', "%{$search}%")
                    ->orWhere('district', 'like', "%{$search}%");
            });
        }

        return Inertia::render('admin/jobs', [
            'jobs' => $query->paginate(15)->withQueryString(),
            'filters' => [
                'status' => $status,
                'search' => $search,
            ],
            'nextReference' => SurveyJob::nextReference(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'reference' => ['nullable', 'string', 'max:40', 'unique:survey_jobs,reference'],
            'title' => ['required', 'string', 'max:160'],
            'client_name' => ['required', 'string', 'max:120'],
            'client_email' => ['required', 'email', 'max:160'],
            'client_phone' => ['nullable', 'string', 'max:40'],
            'service' => ['required', 'string', 'max:120'],
            'district' => ['nullable', 'string', 'max:120'],
            'coordinates' => ['nullable', 'string', 'max:120'],
            'status' => ['required', Rule::in(SurveyJob::STATUSES)],
            'field_date' => ['nullable', 'date'],
            'due_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:4000'],
            'document' => ['nullable', 'file', 'max:20480', 'mimes:pdf,jpg,jpeg,png,dxf,kml,kmz,zip,doc,docx'],
        ]);

        $documentPath = null;
        $documentName = null;

        if ($request->hasFile('document')) {
            $file = $request->file('document');
            $documentName = $file->getClientOriginalName();
            $documentPath = $file->store('jobs', 'local');
        }

        $job = SurveyJob::create([
            'reference' => $validated['reference'] ?: SurveyJob::nextReference(),
            'title' => $validated['title'],
            'client_name' => $validated['client_name'],
            'client_email' => $validated['client_email'],
            'client_phone' => $validated['client_phone'] ?? null,
            'service' => $validated['service'],
            'district' => $validated['district'] ?? null,
            'coordinates' => $validated['coordinates'] ?? null,
            'status' => $validated['status'],
            'field_date' => $validated['field_date'] ?? null,
            'due_date' => $validated['due_date'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'document_path' => $documentPath,
            'document_name' => $documentName,
        ]);

        $job->updates()->create([
            'status' => $job->status,
            'note' => 'Survey job created and assigned reference '.$job->reference.'.',
        ]);

        return back()->with('success', 'Survey job created.');
    }

    public function update(Request $request, SurveyJob $surveyJob): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:160'],
            'status' => ['required', Rule::in(SurveyJob::STATUSES)],
            'coordinates' => ['nullable', 'string', 'max:120'],
            'district' => ['nullable', 'string', 'max:120'],
            'field_date' => ['nullable', 'date'],
            'due_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:4000'],
            'public_note' => ['nullable', 'string', 'max:1000'],
            'document' => ['nullable', 'file', 'max:20480', 'mimes:pdf,jpg,jpeg,png,dxf,kml,kmz,zip,doc,docx'],
        ]);

        $previousStatus = $surveyJob->status;
        $publicNote = trim((string) ($validated['public_note'] ?? ''));
        $data = collect($validated)->except(['document', 'public_note'])->toArray();

        if ($request->hasFile('document')) {
            if ($surveyJob->document_path && Storage::disk('local')->exists($surveyJob->document_path)) {
                Storage::disk('local')->delete($surveyJob->document_path);
            }
            $file = $request->file('document');
            $data['document_name'] = $file->getClientOriginalName();
            $data['document_path'] = $file->store('jobs', 'local');
        }

        $surveyJob->update($data);

        if ($surveyJob->status !== $previousStatus || $publicNote !== '') {
            $surveyJob->updates()->create([
                'status' => $surveyJob->status,
                'note' => $publicNote !== '' ? $publicNote : 'Status updated to '.str_replace('_', ' ', $surveyJob->status).'.',
            ]);
        }

        return back()->with('success', "Updated {$surveyJob->reference}.");
    }

    public function destroy(SurveyJob $surveyJob): RedirectResponse
    {
        if ($surveyJob->document_path && Storage::disk('local')->exists($surveyJob->document_path)) {
            Storage::disk('local')->delete($surveyJob->document_path);
        }

        $surveyJob->delete();

        return back()->with('success', 'Survey job deleted.');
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
