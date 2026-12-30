import { useAssetUrl } from '@/lib/url';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowDownToLine,
    ArrowLeft,
    Calendar,
    Check,
    CheckCircle2,
    Clock,
    Compass,
    Copy,
    FileCheck2,
    MapPin,
    RotateCcw,
    Search,
} from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { CornerMarks } from '../components/site/survey-marks';
import WhatsAppButton, { WhatsAppIcon, buildWhatsAppUrl } from '../components/site/whatsapp-button';
import { site } from '../data/site';
import type { SurveyJobStatus } from '../types';

interface TrackedJobUpdate {
    id: number;
    status: string;
    note: string | null;
    created_at: string;
}

interface TrackedJob {
    reference: string;
    title: string;
    service: string;
    district: string | null;
    coordinates: string | null;
    status: SurveyJobStatus;
    field_date: string | null;
    due_date: string | null;
    document_name: string | null;
    updated_at: string;
    updates: TrackedJobUpdate[];
}

interface TrackProps {
    job: TrackedJob | null;
    downloadUrl: string | null;
    searched: boolean;
    lastQuery?: { reference: string; email: string };
}

const STEPS: { key: SurveyJobStatus; label: string; description: string }[] = [
    { key: 'received', label: 'Received', description: 'Brief logged and reviewed' },
    { key: 'scheduled', label: 'Scheduled', description: 'Fieldwork date assigned' },
    { key: 'processing', label: 'Processing', description: 'Survey data & mapping' },
    { key: 'declaration_ready', label: 'Declaration Ready', description: 'Certified docs prepared' },
    { key: 'completed', label: 'Completed', description: 'Delivered to client' },
];

const HOW_IT_WORKS = [
    {
        step: '01',
        icon: Search,
        title: 'Enter Reference & Email',
        description: 'Use the job reference sent by our team (e.g. CLF-2026-001) and the email on your brief.',
    },
    {
        step: '02',
        icon: Clock,
        title: 'Follow Live Milestones',
        description: 'Check your exact survey stage from site scheduling through processing and updates.',
    },
    {
        step: '03',
        icon: FileCheck2,
        title: 'Download Certified Files',
        description: 'Once ready, securely download signed declarations, plans, and deliverables.',
    },
];

export default function Track({ job, downloadUrl, searched, lastQuery }: TrackProps) {
    const asset = useAssetUrl();
    const [copiedCoords, setCopiedCoords] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        reference: lastQuery?.reference ?? '',
        email: lastQuery?.email ?? '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post(route('track.lookup'), { preserveScroll: true });
    };

    const copyCoords = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedCoords(true);
            setTimeout(() => setCopiedCoords(false), 1800);
        } catch {
            // Clipboard unavailable
        }
    };

    const currentIndex = job ? STEPS.findIndex((step) => step.key === job.status) : -1;
    const progressPercent = currentIndex >= 0 ? (currentIndex / (STEPS.length - 1)) * 100 : 0;

    return (
        <>
            <Head title={`Track Survey Job | ${site.shortName}`}>
                <meta name="description" content={`Track the live status of your mining or land survey job with ${site.name}.`} />
            </Head>

            <div className="flex min-h-screen flex-col overflow-x-clip bg-brand-50/50 font-sans antialiased">
                {/* Branded header */}
                <header className="border-b border-brand-100 bg-white">
                    <div className="h-0.5 w-full bg-gradient-to-r from-ink-900 via-brand-600 to-gold-500" />
                    <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
                        <Link href={route('home')} className="flex items-center gap-2.5">
                            <img src={asset('/images/emblem.png')} alt="Cleofos emblem" className="h-9 w-9 rounded-full object-contain" />
                            <span className="leading-tight">
                                <span className="block font-display text-base font-bold tracking-[0.06em] text-ink-900">CLEOFOS</span>
                                <span className="block text-[9px] font-bold tracking-[0.18em] text-brand-700">JOB TRACKER</span>
                            </span>
                        </Link>
                        <Link
                            href={route('home')}
                            className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 px-3.5 py-2 text-xs font-semibold text-ink-900 transition-colors hover:bg-brand-50"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" /> Back to Site
                        </Link>
                    </div>
                </header>

                <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
                    {/* Hero lookup banner */}
                    <div className="bg-survey-grid-dark relative overflow-hidden rounded-3xl bg-ink-900 p-6 text-white shadow-xl sm:p-10">
                        <img
                            src={asset('/images/topo-map-1600.webp')}
                            alt=""
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.09] mix-blend-luminosity"
                        />
                        <CornerMarks className="border-gold-500/40" />
                        <div className="relative max-w-2xl">
                            <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.22em] text-gold-400 uppercase">
                                <Compass className="h-3.5 w-3.5" />
                                Client Portal
                            </span>
                            <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Track your survey job</h1>
                            <p className="mt-2.5 text-sm leading-relaxed text-brand-100/80 sm:text-base">
                                Enter your Cleofos reference number and the email address used on your enquiry to view live progress and download
                                certified documents.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="relative mt-7 grid gap-3 sm:grid-cols-12">
                            <div className="sm:col-span-5">
                                <label htmlFor="track-ref" className="mb-1.5 block text-[11px] font-bold tracking-wider text-brand-100/75 uppercase">
                                    Job Reference
                                </label>
                                <input
                                    id="track-ref"
                                    required
                                    value={data.reference}
                                    onChange={(e) => setData('reference', e.target.value)}
                                    placeholder="e.g. CLF-2026-001"
                                    className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-gold-400 focus:bg-white/15 focus:outline-none"
                                />
                                {errors.reference && <p className="mt-1 text-xs text-red-300">{errors.reference}</p>}
                            </div>
                            <div className="sm:col-span-4">
                                <label htmlFor="track-email" className="mb-1.5 block text-[11px] font-bold tracking-wider text-brand-100/75 uppercase">
                                    Client Email
                                </label>
                                <input
                                    id="track-email"
                                    type="email"
                                    required
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="you@example.com"
                                    className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-gold-400 focus:bg-white/15 focus:outline-none"
                                />
                                {errors.email && <p className="mt-1 text-xs text-red-300">{errors.email}</p>}
                            </div>
                            <div className="flex items-end sm:col-span-3">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-ink-900 transition-colors hover:bg-gold-400 disabled:opacity-60"
                                >
                                    <Search className="h-4 w-4" />
                                    {processing ? 'Checking...' : 'Track Job'}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Empty state before lookup */}
                    {!searched && !job && (
                        <div className="mt-8 grid gap-4 sm:grid-cols-3">
                            {HOW_IT_WORKS.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div key={item.step} className="rounded-2xl border border-brand-100 bg-white p-5 shadow-xs">
                                        <div className="flex items-center justify-between">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <span className="font-mono text-xs font-bold text-brand-300">{item.step}</span>
                                        </div>
                                        <h2 className="mt-4 font-display text-base font-bold text-ink-900">{item.title}</h2>
                                        <p className="mt-1.5 text-xs leading-relaxed text-ink-900/65">{item.description}</p>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Not found state */}
                    {searched && !job && (
                        <div className="mt-8 rounded-3xl border border-brand-100 bg-white p-8 text-center shadow-sm">
                            <p className="font-display text-xl font-bold text-ink-900">No matching survey job found</p>
                            <p className="mx-auto mt-2 max-w-md text-sm text-ink-900/65">
                                Double-check your reference number (for example <span className="font-mono font-semibold">CLF-2026-001</span>) and email
                                address, or contact our team on WhatsApp for assistance.
                            </p>
                        </div>
                    )}

                    {/* Job result */}
                    {job && (
                        <div className="mt-8 overflow-hidden rounded-3xl border border-brand-100 bg-white shadow-lg shadow-brand-100/50">
                            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-brand-100 p-6 sm:p-8">
                                <div>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <span className="font-mono text-xs font-bold tracking-wider text-brand-700">{job.reference}</span>
                                        <Link
                                            href={route('track.index')}
                                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-900/50 transition-colors hover:text-brand-700"
                                        >
                                            <RotateCcw className="h-3 w-3" /> Track another
                                        </Link>
                                    </div>
                                    <h2 className="mt-1.5 font-display text-2xl font-bold text-ink-900">{job.title}</h2>
                                    <p className="mt-1 text-sm text-ink-900/65">{job.service}</p>
                                </div>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3.5 py-1.5 text-xs font-bold tracking-wide text-brand-800 uppercase">
                                    <CheckCircle2 className="h-3.5 w-3.5 text-brand-700" />
                                    {job.status.replace('_', ' ')}
                                </span>
                            </div>

                            {/* 5-step connected progress tracker */}
                            <div className="border-b border-brand-100 p-6 sm:p-8">
                                <div className="relative">
                                    {/* Desktop horizontal rail */}
                                    <div aria-hidden="true" className="absolute top-[1.1rem] right-[10%] left-[10%] hidden h-1 rounded-full bg-brand-100 md:block">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-brand-600 to-gold-500 transition-all duration-700"
                                            style={{ width: `${progressPercent}%` }}
                                        />
                                    </div>

                                    <ol className="relative grid gap-5 md:grid-cols-5">
                                        {STEPS.map((step, index) => {
                                            const isDone = index <= currentIndex;
                                            const isCurrent = index === currentIndex;
                                            const isLast = index === STEPS.length - 1;
                                            return (
                                                <li key={step.key} className="relative flex items-start gap-3.5 md:flex-col md:items-center md:gap-2 md:text-center">
                                                    {/* Mobile vertical connector */}
                                                    {!isLast && (
                                                        <span
                                                            aria-hidden="true"
                                                            className={`absolute top-9 left-[1.08rem] h-[calc(100%-0.5rem)] w-0.5 md:hidden ${
                                                                index < currentIndex ? 'bg-brand-600' : 'bg-brand-100'
                                                            }`}
                                                        />
                                                    )}
                                                    <div
                                                        className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold transition-all ${
                                                            isCurrent
                                                                ? 'bg-gold-500 text-ink-900 shadow-md shadow-gold-500/30 ring-4 ring-gold-400/30'
                                                                : isDone
                                                                  ? 'bg-brand-600 text-white'
                                                                  : 'bg-brand-50 text-ink-900/35 ring-1 ring-brand-200'
                                                        }`}
                                                    >
                                                        {isDone ? <CheckCircle2 className="h-4 w-4" /> : `0${index + 1}`}
                                                    </div>
                                                    <div>
                                                        <p className={`text-sm font-bold ${isDone ? 'text-ink-900' : 'text-ink-900/45'}`}>{step.label}</p>
                                                        <p className="mt-0.5 text-xs text-ink-900/55">{step.description}</p>
                                                    </div>
                                                </li>
                                            );
                                        })}
                                    </ol>
                                </div>
                            </div>

                            {/* Meta details & optional coordinates chip */}
                            <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-4">
                                <div className="rounded-2xl bg-brand-50/50 p-4">
                                    <p className="text-[11px] font-bold tracking-wider text-ink-900/45 uppercase">District / Site</p>
                                    <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ink-900">
                                        <MapPin className="h-4 w-4 shrink-0 text-brand-600" />
                                        <span className="truncate">{job.district || 'To be confirmed'}</span>
                                    </p>
                                </div>
                                <div className="rounded-2xl bg-brand-50/50 p-4">
                                    <p className="text-[11px] font-bold tracking-wider text-ink-900/45 uppercase">Field Date</p>
                                    <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ink-900">
                                        <Calendar className="h-4 w-4 shrink-0 text-brand-600" />
                                        {job.field_date || 'Pending'}
                                    </p>
                                </div>
                                <div className="rounded-2xl bg-brand-50/50 p-4">
                                    <p className="text-[11px] font-bold tracking-wider text-ink-900/45 uppercase">Target Completion</p>
                                    <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ink-900">
                                        <Calendar className="h-4 w-4 shrink-0 text-brand-600" />
                                        {job.due_date || 'Pending'}
                                    </p>
                                </div>
                                <div className="rounded-2xl bg-brand-50/50 p-4">
                                    <p className="text-[11px] font-bold tracking-wider text-ink-900/45 uppercase">
                                        {job.coordinates ? 'Site Coordinates' : 'Last Updated'}
                                    </p>
                                    {job.coordinates ? (
                                        <div className="mt-1 flex items-center justify-between gap-2">
                                            <span className="truncate font-mono text-xs font-semibold text-ink-900">{job.coordinates}</span>
                                            <button
                                                type="button"
                                                onClick={() => copyCoords(job.coordinates!)}
                                                aria-label="Copy coordinates"
                                                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white text-ink-900/60 ring-1 ring-brand-200 hover:text-brand-700"
                                            >
                                                {copiedCoords ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                                            </button>
                                        </div>
                                    ) : (
                                        <p className="mt-1 font-mono text-sm font-semibold text-ink-900">{job.updated_at}</p>
                                    )}
                                </div>
                            </div>

                            {downloadUrl && job.document_name && (
                                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-brand-100 bg-brand-50/40 px-6 py-5 sm:px-8">
                                    <div>
                                        <p className="text-xs font-bold tracking-wider text-brand-700 uppercase">Certified Deliverable Ready</p>
                                        <p className="mt-0.5 text-sm font-semibold text-ink-900">{job.document_name}</p>
                                    </div>
                                    <a
                                        href={downloadUrl}
                                        className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
                                    >
                                        <ArrowDownToLine className="h-4 w-4 text-gold-400" />
                                        Download File
                                    </a>
                                </div>
                            )}

                            {/* Public progress history timeline */}
                            {job.updates && job.updates.length > 0 && (
                                <div className="border-t border-brand-100 p-6 sm:p-8">
                                    <h3 className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-ink-900/60 uppercase">
                                        <Clock className="h-4 w-4 text-brand-600" />
                                        Progress History
                                    </h3>
                                    <ol className="mt-4 space-y-4 border-l-2 border-brand-100 pl-5">
                                        {job.updates.map((update, idx) => (
                                            <li key={update.id} className="relative">
                                                <span
                                                    aria-hidden="true"
                                                    className={`absolute top-1.5 -left-[1.6rem] h-2.5 w-2.5 rounded-full ring-4 ring-white ${
                                                        idx === 0 ? 'bg-gold-500' : 'bg-brand-400'
                                                    }`}
                                                />
                                                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                                                    <span className="text-xs font-bold tracking-wide text-brand-700 uppercase">
                                                        {update.status.replace('_', ' ')}
                                                    </span>
                                                    <span className="font-mono text-[11px] text-ink-900/50">{update.created_at}</span>
                                                </div>
                                                {update.note && <p className="mt-1 text-sm leading-relaxed text-ink-900/75">{update.note}</p>}
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                            )}

                            {/* Job-specific WhatsApp quick action */}
                            <div className="flex flex-col items-start justify-between gap-3 border-t border-brand-100 bg-ink-900 px-6 py-5 text-white sm:flex-row sm:items-center sm:px-8">
                                <div className="text-sm">
                                    <p className="font-semibold text-white">Have a question about {job.reference}?</p>
                                    <p className="text-xs text-brand-100/75">Message our team directly with your reference pre-filled.</p>
                                </div>
                                <a
                                    href={buildWhatsAppUrl(
                                        `Hello Cleofos Mining & Land Surveys, I have a question about job ${job.reference} (${job.title}).`,
                                    )}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#20BD5A] sm:w-auto"
                                >
                                    <WhatsAppIcon className="h-4 w-4" />
                                    Ask About This Job
                                </a>
                            </div>
                        </div>
                    )}
                </main>

                {/* Anchored compact footer */}
                <footer className="border-t border-brand-100 bg-white">
                    <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 pt-5 pb-20 text-center text-xs text-ink-900/60 sm:flex-row sm:px-6 sm:pb-5 sm:text-left">
                        <p>
                            &copy; {new Date().getFullYear()} {site.name} · AMSZ Reg. No. {site.contact.amsz}
                        </p>
                        <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
                            <a href={`tel:${site.contact.phones[0].replace(/\s+/g, '')}`} className="hover:text-brand-700">
                                {site.contact.phones[0]}
                            </a>
                            <a href={`mailto:${site.contact.email}`} className="hover:text-brand-700">
                                {site.contact.email}
                            </a>
                        </p>
                    </div>
                </footer>

                <WhatsAppButton />
            </div>
        </>
    );
}
