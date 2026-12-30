<?php

namespace App\Http\Controllers;

use App\Models\Enquiry;
use App\Models\SurveyJob;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('dashboard', [
            'stats' => [
                'newEnquiries' => Enquiry::where('status', 'new')->count(),
                'totalEnquiries' => Enquiry::count(),
                'activeJobs' => SurveyJob::whereNotIn('status', ['completed'])->count(),
                'readyDeclarations' => SurveyJob::where('status', 'declaration_ready')->count(),
            ],
            'recentEnquiries' => Enquiry::latest()->take(5)->get(),
            'recentJobs' => SurveyJob::latest()->take(5)->get(),
        ]);
    }
}
