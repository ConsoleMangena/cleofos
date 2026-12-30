<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EnquiryController;
use App\Http\Controllers\SurveyJobController;
use App\Http\Controllers\TrackJobController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('home');
})->name('home');

Route::post('/enquiries', [EnquiryController::class, 'store'])
    ->middleware('throttle:10,1')
    ->name('enquiries.store');

Route::get('/sitemap.xml', function () {
    $homeUrl = route('home');
    $lastmod = now()->toDateString();

    $xml = <<<XML
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url>
        <loc>{$homeUrl}</loc>
        <lastmod>{$lastmod}</lastmod>
        <priority>1.0</priority>
    </url>
</urlset>
XML;

    return response($xml, 200, ['Content-Type' => 'application/xml']);
})->name('sitemap');

Route::get('/robots.txt', function () {
    $lines = [
        'User-agent: *',
        'Disallow: /dashboard',
        'Disallow: /admin/',
        'Disallow: /settings',
        'Disallow: /login',
        'Disallow: /register',
        '',
        'Sitemap: '.route('sitemap'),
    ];

    return response(implode("\n", $lines), 200, ['Content-Type' => 'text/plain']);
})->name('robots');

if (! config('app.management_enabled')) {
    Route::get('/{area}/{path?}', fn () => response()->view('coming-soon', [], 200, [
        'X-Robots-Tag' => 'noindex',
        'Cache-Control' => 'no-store',
    ]))->whereIn('area', [
        'dashboard', 'admin', 'settings', 'track', 'login', 'register', 'management',
        'forgot-password', 'reset-password', 'verify-email', 'confirm-password',
    ])->where('path', '.*');

    return;
}

Route::get('/track', [TrackJobController::class, 'index'])->name('track.index');
Route::post('/track', [TrackJobController::class, 'lookup'])
    ->middleware('throttle:20,1')
    ->name('track.lookup');
Route::get('/track/{surveyJob}/download', [TrackJobController::class, 'download'])
    ->middleware('signed')
    ->name('track.download');

Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('/admin/enquiries', [EnquiryController::class, 'index'])->name('admin.enquiries.index');
    Route::patch('/admin/enquiries/{enquiry}', [EnquiryController::class, 'update'])->name('admin.enquiries.update');
    Route::delete('/admin/enquiries/{enquiry}', [EnquiryController::class, 'destroy'])->name('admin.enquiries.destroy');
    Route::get('/admin/enquiries/{enquiry}/attachment', [EnquiryController::class, 'download'])->name('admin.enquiries.download');
    Route::post('/admin/enquiries/{enquiry}/convert', [EnquiryController::class, 'convertToJob'])->name('admin.enquiries.convert');

    Route::get('/admin/jobs', [SurveyJobController::class, 'index'])->name('admin.jobs.index');
    Route::post('/admin/jobs', [SurveyJobController::class, 'store'])->name('admin.jobs.store');
    Route::match(['patch', 'post'], '/admin/jobs/{surveyJob}', [SurveyJobController::class, 'update'])->name('admin.jobs.update');
    Route::delete('/admin/jobs/{surveyJob}', [SurveyJobController::class, 'destroy'])->name('admin.jobs.destroy');
    Route::get('/admin/jobs/{surveyJob}/document', [SurveyJobController::class, 'download'])->name('admin.jobs.download');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
