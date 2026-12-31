import { useAssetUrl } from '@/lib/url';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowDownToLine, ArrowLeft, Calendar, Check, CheckCircle2, Clock, Compass, Copy, FileCheck2, MapPin, RotateCcw, Search } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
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

            <div className="bg-brand-50/50 flex min-h-screen flex-col overflow-x-clip font-sans antialiased">
                <a
                    href="#track-main-content"
                    className="bg-ink-900 fixed top-3 left-3 z-[100] -translate-y-24 rounded-lg px-4 py-2.5 text-sm font-bold text-white shadow-lg focus:translate-y-0 motion-safe:transition-transform"
                >
                    Skip to main content
                </a>
                {/* Branded header */}
                <header className="border-brand-100 border-b bg-white">
                    <div className="from-ink-900 via-brand-600 to-gold-500 h-0.5 w-full bg-gradient-to-r" />
                    <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
                        <Link href={route('home')} className="flex items-center gap-2.5">
                            <img src={asset('/images/emblem.png')} alt="Cleofos emblem" className="h-9 w-9 rounded-full object-contain" />
                            <span className="leading-tight">
                                <span className="font-display text-ink-900 block text-base font-bold tracking-[0.06em]">CLEOFOS</span>
                                <span className="text-brand-700 block text-xs font-bold tracking-[0.18em]">JOB TRACKER</span>
                            </span>
                        </Link>
                        <Link
                            href={route('home')}
                            className="border-brand-200 text-ink-900 hover:bg-brand-50 inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" /> Back to Site
                        </Link>
                    </div>
                </header>

                <main id="track-main-content" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 outline-none sm:px-6 sm:py-14">
                    {/* Hero lookup banner */}
                    <div className="bg-survey-grid-dark bg-ink-900 relative overflow-hidden rounded-3xl p-6 text-white shadow-xl sm:p-10">
                        <img
                            src={asset('/images/topo-map-1600.webp')}
                            alt=""
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.09] mix-blend-luminosity"
                        />
                        <CornerMarks className="border-gold-500/40" />
                        <div className="relative max-w-2xl">
                            <span className="text-gold-400 inline-flex items-center gap-2 text-xs font-bold tracking-[0.22em] uppercase">
                                <Compass className="h-3.5 w-3.5" />
                                Client Portal
                            </span>
                            <h1 className="font-display mt-3 text-3xl font-bold sm:text-4xl">Track your survey job</h1>
                            <p className="text-brand-100/80 mt-2.5 text-sm leading-relaxed sm:text-base">
                                Enter your Cleofos reference number and the email address used on your enquiry to view live progress and download
                                certified documents.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="relative mt-7 grid gap-3 sm:grid-cols-12">
                            <div className="sm:col-span-5">
                                <label htmlFor="track-ref" className="text-brand-100/75 mb-1.5 block text-xs font-bold tracking-wider uppercase">
                                    Job Reference
                                </label>
                                <input
                                    id="track-ref"
                                    required
                                    aria-invalid={errors.reference ? true : undefined}
                                    aria-describedby={errors.reference ? 'track-reference-error' : undefined}
                                    value={data.reference}
                                    onChange={(e) => setData('reference', e.target.value)}
                                    placeholder="e.g. CLF-2026-001"
                                    className="focus:border-gold-400 w-full rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/70 focus:bg-white/15 focus:outline-none"
                                />
                                {errors.reference && (
                                    <p id="track-reference-error" role="alert" className="mt-1 text-xs text-red-300">
                                        {errors.reference}
                                    </p>
                                )}
                            </div>
                            <div className="sm:col-span-4">
                                <label htmlFor="track-email" className="text-brand-100/75 mb-1.5 block text-xs font-bold tracking-wider uppercase">
                                    Client Email
                                </label>
                                <input
                                    id="track-email"
                                    type="email"
                                    required
                                    aria-invalid={errors.email ? true : undefined}
                                    aria-describedby={errors.email ? 'track-email-error' : undefined}
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="you@example.com"
                                    className="focus:border-gold-400 w-full rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/70 focus:bg-white/15 focus:outline-none"
                                />
                                {errors.email && (
                                    <p id="track-email-error" role="alert" className="mt-1 text-xs text-red-300">
                                        {errors.email}
                                    </p>
                                )}
                            </div>
                            <div className="flex items-end sm:col-span-3">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-gold-500 text-ink-900 hover:bg-gold-400 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-colors disabled:opacity-60"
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
                                    <div key={item.step} className="border-brand-100 rounded-2xl border bg-white p-5 shadow-xs">
                                        <div className="flex items-center justify-between">
                                            <div className="bg-brand-50 text-brand-700 ring-brand-100 flex h-10 w-10 items-center justify-center rounded-xl ring-1">
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <span className="text-brand-700 font-mono text-xs font-bold">{item.step}</span>
                                        </div>
                                        <h2 className="font-display text-ink-900 mt-4 text-base font-bold">{item.title}</h2>
                                        <p className="text-ink-900/70 mt-1.5 text-xs leading-relaxed">{item.description}</p>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Not found state */}
                    {searched && !job && (
                        <div className="border-brand-100 mt-8 rounded-3xl border bg-white p-8 text-center shadow-sm">
                            <p className="font-display text-ink-900 text-xl font-bold">No matching survey job found</p>
                            <p className="text-ink-900/70 mx-auto mt-2 max-w-md text-sm">
                                Double-check your reference number (for example <span className="font-mono font-semibold">CLF-2026-001</span>) and
                                email address, or contact our team on WhatsApp for assistance.
                            </p>
                        </div>
                    )}

                    {/* Job result */}
                    {job && (
                        <div className="border-brand-100 shadow-brand-100/50 mt-8 overflow-hidden rounded-3xl border bg-white shadow-lg">
                            <div className="border-brand-100 flex flex-wrap items-start justify-between gap-4 border-b p-6 sm:p-8">
                                <div>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <span className="text-brand-700 font-mono text-xs font-bold tracking-wider">{job.reference}</span>
                                        <Link
                                            href={route('track.index')}
                                            className="text-ink-900/70 hover:text-brand-700 inline-flex items-center gap-1 text-xs font-semibold transition-colors"
                                        >
                                            <RotateCcw className="h-3 w-3" /> Track another
                                        </Link>
                                    </div>
                                    <h2 className="font-display text-ink-900 mt-1.5 text-2xl font-bold">{job.title}</h2>
                                    <p className="text-ink-900/70 mt-1 text-sm">{job.service}</p>
                                </div>
                                <span className="bg-brand-100 text-brand-800 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold tracking-wide uppercase">
                                    <CheckCircle2 className="text-brand-700 h-3.5 w-3.5" />
                                    {job.status.replace('_', ' ')}
                                </span>
                            </div>

                            {/* 5-step connected progress tracker */}
                            <div className="border-brand-100 border-b p-6 sm:p-8">
                                <div className="relative">
                                    {/* Desktop horizontal rail */}
                                    <div
                                        aria-hidden="true"
                                        className="bg-brand-100 absolute top-[1.1rem] right-[10%] left-[10%] hidden h-1 rounded-full md:block"
                                    >
                                        <div
                                            className="from-brand-600 to-gold-500 h-full rounded-full bg-gradient-to-r motion-safe:transition-all motion-safe:duration-700"
                                            style={{ width: `${progressPercent}%` }}
                                        />
                                    </div>

                                    <ol className="relative grid gap-5 md:grid-cols-5">
                                        {STEPS.map((step, index) => {
                                            const isDone = index <= currentIndex;
                                            const isCurrent = index === currentIndex;
                                            const isLast = index === STEPS.length - 1;
                                            return (
                                                <li
                                                    key={step.key}
                                                    aria-current={isCurrent ? 'step' : undefined}
                                                    className="relative flex items-start gap-3.5 md:flex-col md:items-center md:gap-2 md:text-center"
                                                >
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
                                                                ? 'bg-gold-500 text-ink-900 shadow-gold-500/30 ring-gold-400/30 shadow-md ring-4'
                                                                : isDone
                                                                  ? 'bg-brand-600 text-white'
                                                                  : 'bg-brand-50 text-ink-900/70 ring-brand-200 ring-1'
                                                        }`}
                                                    >
                                                        {isDone ? <CheckCircle2 className="h-4 w-4" /> : `0${index + 1}`}
                                                    </div>
                                                    <div>
                                                        <span className="sr-only">
                                                            {isCurrent ? 'Current step. ' : isDone ? 'Completed. ' : 'Upcoming. '}
                                                        </span>
                                                        <p className={`text-sm font-bold ${isDone ? 'text-ink-900' : 'text-ink-900/70'}`}>
                                                            {step.label}
                                                        </p>
                                                        <p className="text-ink-900/70 mt-0.5 text-xs">{step.description}</p>
                                                    </div>
                                                </li>
                                            );
                                        })}
                                    </ol>
                                </div>
                            </div>

                            {/* Meta details & optional coordinates chip */}
                            <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-4">
                                <div className="bg-brand-50/50 rounded-2xl p-4">
                                    <p className="text-ink-900/70 text-xs font-bold tracking-wider uppercase">District / Site</p>
                                    <p className="text-ink-900 mt-1 flex items-center gap-1.5 text-sm font-semibold">
                                        <MapPin className="text-brand-600 h-4 w-4 shrink-0" />
                                        <span className="truncate">{job.district || 'To be confirmed'}</span>
                                    </p>
                                </div>
                                <div className="bg-brand-50/50 rounded-2xl p-4">
                                    <p className="text-ink-900/70 text-xs font-bold tracking-wider uppercase">Field Date</p>
                                    <p className="text-ink-900 mt-1 flex items-center gap-1.5 text-sm font-semibold">
                                        <Calendar className="text-brand-600 h-4 w-4 shrink-0" />
                                        {job.field_date || 'Pending'}
                                    </p>
                                </div>
                                <div className="bg-brand-50/50 rounded-2xl p-4">
                                    <p className="text-ink-900/70 text-xs font-bold tracking-wider uppercase">Target Completion</p>
                                    <p className="text-ink-900 mt-1 flex items-center gap-1.5 text-sm font-semibold">
                                        <Calendar className="text-brand-600 h-4 w-4 shrink-0" />
                                        {job.due_date || 'Pending'}
                                    </p>
                                </div>
                                <div className="bg-brand-50/50 rounded-2xl p-4">
                                    <p className="text-ink-900/70 text-xs font-bold tracking-wider uppercase">
                                        {job.coordinates ? 'Site Coordinates' : 'Last Updated'}
                                    </p>
                                    {job.coordinates ? (
                                        <div className="mt-1 flex items-center justify-between gap-2">
                                            <span className="text-ink-900 truncate font-mono text-xs font-semibold">{job.coordinates}</span>
                                            <button
                                                type="button"
                                                onClick={() => copyCoords(job.coordinates!)}
                                                aria-label="Copy coordinates"
                                                className="text-ink-900/70 ring-brand-200 hover:text-brand-700 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-white ring-1"
                                            >
                                                {copiedCoords ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                                            </button>
                                        </div>
                                    ) : (
                                        <p className="text-ink-900 mt-1 font-mono text-sm font-semibold">{job.updated_at}</p>
                                    )}
                                </div>
                            </div>

                            {downloadUrl && job.document_name && (
                                <div className="border-brand-100 bg-brand-50/40 flex flex-wrap items-center justify-between gap-4 border-t px-6 py-5 sm:px-8">
                                    <div>
                                        <p className="text-brand-700 text-xs font-bold tracking-wider uppercase">Certified Deliverable Ready</p>
                                        <p className="text-ink-900 mt-0.5 text-sm font-semibold">{job.document_name}</p>
                                    </div>
                                    <a
                                        href={downloadUrl}
                                        className="bg-ink-900 hover:bg-brand-700 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-colors"
                                    >
                                        <ArrowDownToLine className="text-gold-400 h-4 w-4" />
                                        Download File
                                    </a>
                                </div>
                            )}

                            {/* Public progress history timeline */}
                            {job.updates && job.updates.length > 0 && (
                                <div className="border-brand-100 border-t p-6 sm:p-8">
                                    <h3 className="text-ink-900/70 flex items-center gap-2 text-xs font-bold tracking-[0.2em] uppercase">
                                        <Clock className="text-brand-600 h-4 w-4" />
                                        Progress History
                                    </h3>
                                    <ol className="border-brand-100 mt-4 space-y-4 border-l-2 pl-5">
                                        {job.updates.map((update, idx) => (
                                            <li key={update.id} className="relative">
                                                <span
                                                    aria-hidden="true"
                                                    className={`absolute top-1.5 -left-[1.6rem] h-2.5 w-2.5 rounded-full ring-4 ring-white ${
                                                        idx === 0 ? 'bg-gold-500' : 'bg-brand-400'
                                                    }`}
                                                />
                                                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                                                    <span className="text-brand-700 text-xs font-bold tracking-wide uppercase">
                                                        {update.status.replace('_', ' ')}
                                                    </span>
                                                    <span className="text-ink-900/70 font-mono text-xs">{update.created_at}</span>
                                                </div>
                                                {update.note && <p className="text-ink-900/75 mt-1 text-sm leading-relaxed">{update.note}</p>}
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                            )}

                            {/* Job-specific WhatsApp quick action */}
                            <div className="border-brand-100 bg-ink-900 flex flex-col items-start justify-between gap-3 border-t px-6 py-5 text-white sm:flex-row sm:items-center sm:px-8">
                                <div className="text-sm">
                                    <p className="font-semibold text-white">Have a question about {job.reference}?</p>
                                    <p className="text-brand-100/75 text-xs">Message our team directly with your reference pre-filled.</p>
                                </div>
                                <a
                                    href={buildWhatsAppUrl(
                                        `Hello Cleofos Mining & Land Surveys, I have a question about job ${job.reference} (${job.title}).`,
                                    )}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0E7A6D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#096956] sm:w-auto"
                                >
                                    <WhatsAppIcon className="h-4 w-4" />
                                    Ask About This Job
                                </a>
                            </div>
                        </div>
                    )}
                </main>

                {/* Anchored compact footer */}
                <footer className="border-brand-100 border-t bg-white">
                    <div className="text-ink-900/70 mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 pt-5 pb-20 text-center text-xs sm:flex-row sm:px-6 sm:pb-5 sm:text-left">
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
