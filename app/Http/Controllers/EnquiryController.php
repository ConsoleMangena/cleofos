<?php

namespace App\Http\Controllers;

use App\Models\Enquiry;
use App\Models\SurveyJob;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class EnquiryController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        // Honeypot: humans never see this field. Bots that fill it get a silent
        // success response, but nothing is stored or emailed.
        if ($request->filled('website')) {
            Log::info('Enquiry honeypot triggered — possible spam bot.', ['ip' => $request->ip()]);

            return back()->with('success', 'Thank you! Your enquiry has been saved and our team will respond shortly.');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160'],
            'phone' => ['nullable', 'string', 'max:40'],
            'service' => ['nullable', 'string', 'max:120'],
            'district' => ['nullable', 'string', 'max:120'],
            'scale' => ['nullable', 'string', 'max:120'],
            'message' => ['required', 'string', 'max:4000'],
            'attachment' => ['nullable', 'file', 'max:10240', 'mimes:pdf,jpg,jpeg,png,webp,dxf,kml,kmz,zip'],
        ]);

        $attachmentPath = null;
        $attachmentName = null;

        if ($request->hasFile('attachment')) {
            $file = $request->file('attachment');
            $attachmentName = $file->getClientOriginalName();
            $attachmentPath = $file->store('enquiries', 'local');
        }

        $enquiry = Enquiry::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'service' => $validated['service'] ?? null,
            'district' => $validated['district'] ?? null,
            'scale' => $validated['scale'] ?? null,
            'message' => $validated['message'],
            'attachment_path' => $attachmentPath,
            'attachment_name' => $attachmentName,
            'status' => 'new',
        ]);

        try {
            $notifyTo = config('mail.notify_to', 'info@cleofos.co.zw');
            $body = implode("\n", array_filter([
                "New enquiry received on the Cleofos website.",
                "Name: {$enquiry->name}",
                "Email: {$enquiry->email}",
                $enquiry->phone ? "Phone: {$enquiry->phone}" : null,
                $enquiry->service ? "Service: {$enquiry->service}" : null,
                $enquiry->district ? "District/Location: {$enquiry->district}" : null,
                $enquiry->scale ? "Scale/Claims: {$enquiry->scale}" : null,
                $enquiry->attachment_name ? "Attachment: {$enquiry->attachment_name}" : null,
                '',
                $enquiry->message,
            ]));

            Mail::raw($body, function ($message) use ($notifyTo, $enquiry) {
                $message->to($notifyTo)
                    ->replyTo($enquiry->email, $enquiry->name)
                    ->subject("New Cleofos Enquiry — {$enquiry->name}");
            });
        } catch (\Throwable $e) {
            Log::warning('Failed to send enquiry notification email.', [
                'enquiry_id' => $enquiry->id,
                'error' => $e->getMessage(),
            ]);
        }

        return back()->with('success', 'Thank you! Your enquiry has been saved and our team will respond shortly.');
    }

    public function index(Request $request): Response
    {
        $status = $request->string('status')->toString();
        $search = $request->string('search')->toString();

        $query = Enquiry::query()->latest();

        if ($status && in_array($status, Enquiry::STATUSES, true)) {
            $query->where('status', $status);
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('service', 'like', "%{$search}%")
                    ->orWhere('district', 'like', "%{$search}%");
            });
        }

        return Inertia::render('admin/enquiries', [
            'enquiries' => $query->paginate(15)->withQueryString(),
            'filters' => [
                'status' => $status,
                'search' => $search,
            ],
            'counts' => [
                'all' => Enquiry::count(),
                'new' => Enquiry::where('status', 'new')->count(),
                'quoted' => Enquiry::where('status', 'quoted')->count(),
                'won' => Enquiry::where('status', 'won')->count(),
                'closed' => Enquiry::where('status', 'closed')->count(),
            ],
        ]);
    }

    public function update(Request $request, Enquiry $enquiry): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(Enquiry::STATUSES)],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $enquiry->update($validated);

        return back()->with('success', 'Enquiry updated.');
    }

    public function destroy(Enquiry $enquiry): RedirectResponse
    {
        if ($enquiry->attachment_path && Storage::disk('local')->exists($enquiry->attachment_path)) {
            Storage::disk('local')->delete($enquiry->attachment_path);
        }

        $enquiry->delete();

        return back()->with('success', 'Enquiry deleted.');
    }

    public function download(Enquiry $enquiry): StreamedResponse
    {
        abort_unless($enquiry->attachment_path && Storage::disk('local')->exists($enquiry->attachment_path), 404);

        return Storage::disk('local')->download(
            $enquiry->attachment_path,
            $enquiry->attachment_name ?: basename($enquiry->attachment_path),
        );
    }

    public function convertToJob(Enquiry $enquiry): RedirectResponse
    {
        $job = SurveyJob::create([
            'reference' => SurveyJob::nextReference(),
            'title' => $enquiry->service ?: 'Surveying Project',
            'client_name' => $enquiry->name,
            'client_email' => $enquiry->email,
            'client_phone' => $enquiry->phone,
            'service' => $enquiry->service ?: 'General Surveying',
            'district' => $enquiry->district,
            'status' => 'received',
            'notes' => $enquiry->message,
        ]);

        $job->updates()->create([
            'status' => 'received',
            'note' => 'Survey brief received and logged into our system.',
        ]);

        $enquiry->update(['status' => 'won']);

        return redirect()->route('admin.jobs.index')->with('success', "Converted to Survey Job {$job->reference}.");
    }
}
