import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Enquiry, type SurveyJob } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Compass, FileCheck2, Inbox, Sparkles } from 'lucide-react';

interface DashboardProps {
    stats: {
        newEnquiries: number;
        totalEnquiries: number;
        activeJobs: number;
        readyDeclarations: number;
    };
    recentEnquiries: Enquiry[];
    recentJobs: SurveyJob[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

const statusBadge = (status: string) => {
    const map: Record<string, string> = {
        new: 'bg-amber-100 text-amber-800',
        quoted: 'bg-blue-100 text-blue-800',
        won: 'bg-emerald-100 text-emerald-800',
        closed: 'bg-gray-100 text-gray-700',
        received: 'bg-slate-100 text-slate-700',
        scheduled: 'bg-indigo-100 text-indigo-800',
        processing: 'bg-purple-100 text-purple-800',
        declaration_ready: 'bg-amber-100 text-amber-800',
        completed: 'bg-emerald-100 text-emerald-800',
    };
    return map[status] ?? 'bg-gray-100 text-gray-700';
};

export default function Dashboard({ stats, recentEnquiries, recentJobs }: DashboardProps) {
    const cards = [
        { label: 'New Enquiries', value: stats.newEnquiries, icon: Sparkles, href: route('admin.enquiries.index', { status: 'new' }) },
        { label: 'Total Enquiries', value: stats.totalEnquiries, icon: Inbox, href: route('admin.enquiries.index') },
        { label: 'Active Survey Jobs', value: stats.activeJobs, icon: Compass, href: route('admin.jobs.index') },
        { label: 'Declarations Ready', value: stats.readyDeclarations, icon: FileCheck2, href: route('admin.jobs.index', { status: 'declaration_ready' }) },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard — Cleofos Operations" />
            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                {/* KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {cards.map((card) => (
                        <Link
                            key={card.label}
                            href={card.href}
                            className="group rounded-2xl border border-sidebar-border/70 bg-card p-5 transition-all hover:border-brand-300 hover:shadow-md"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{card.label}</span>
                                <card.icon className="h-5 w-5 text-brand-600" />
                            </div>
                            <p className="mt-3 font-display text-3xl font-bold text-foreground">{card.value}</p>
                        </Link>
                    ))}
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Recent Enquiries */}
                    <section className="rounded-2xl border border-sidebar-border/70 bg-card">
                        <div className="flex items-center justify-between border-b border-sidebar-border/70 px-5 py-4">
                            <h2 className="font-semibold text-foreground">Recent Enquiries</h2>
                            <Link href={route('admin.enquiries.index')} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline">
                                View all <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                        {recentEnquiries.length === 0 ? (
                            <p className="p-6 text-sm text-muted-foreground">No enquiries received yet. Website submissions will appear here.</p>
                        ) : (
                            <ul className="divide-y divide-sidebar-border/70">
                                {recentEnquiries.map((item) => (
                                    <li key={item.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-foreground">{item.name}</p>
                                            <p className="truncate text-xs text-muted-foreground">
                                                {item.service || 'General enquiry'} {item.district ? `· ${item.district}` : ''}
                                            </p>
                                        </div>
                                        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusBadge(item.status)}`}>
                                            {item.status}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    {/* Recent Survey Jobs */}
                    <section className="rounded-2xl border border-sidebar-border/70 bg-card">
                        <div className="flex items-center justify-between border-b border-sidebar-border/70 px-5 py-4">
                            <h2 className="font-semibold text-foreground">Recent Survey Jobs</h2>
                            <Link href={route('admin.jobs.index')} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline">
                                Manage jobs <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                        {recentJobs.length === 0 ? (
                            <p className="p-6 text-sm text-muted-foreground">No survey jobs yet. Convert an enquiry or create a job to get started.</p>
                        ) : (
                            <ul className="divide-y divide-sidebar-border/70">
                                {recentJobs.map((job) => (
                                    <li key={job.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-foreground">
                                                <span className="mr-2 font-mono text-xs text-brand-700">{job.reference}</span>
                                                {job.title}
                                            </p>
                                            <p className="truncate text-xs text-muted-foreground">
                                                {job.client_name} {job.district ? `· ${job.district}` : ''}
                                            </p>
                                        </div>
                                        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusBadge(job.status)}`}>
                                            {job.status.replace('_', ' ')}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
