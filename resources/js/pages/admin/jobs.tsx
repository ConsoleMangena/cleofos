import { WhatsAppIcon } from '@/components/site/whatsapp-button';
import { site } from '@/data/site';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Paginated, type SharedData, type SurveyJob, type SurveyJobStatus } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Check, CheckCircle2, Copy, Download, Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

interface JobsPageProps {
    jobs: Paginated<SurveyJob>;
    filters: { status: string; search: string };
    nextReference: string;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Survey Jobs', href: '/admin/jobs' },
];

const STATUSES: SurveyJobStatus[] = ['received', 'scheduled', 'processing', 'declaration_ready', 'completed'];

const badgeClass: Record<SurveyJobStatus, string> = {
    received: 'bg-slate-100 text-slate-700',
    scheduled: 'bg-indigo-100 text-indigo-800',
    processing: 'bg-purple-100 text-purple-800',
    declaration_ready: 'bg-amber-100 text-amber-800',
    completed: 'bg-emerald-100 text-emerald-800',
};

function notifyClientWhatsApp(job: SurveyJob) {
    if (!job.client_phone) return '#';
    let digits = job.client_phone.replace(/\D/g, '');
    if (digits.startsWith('0')) {
        digits = `263${digits.slice(1)}`;
    }
    const statusLabel = job.status.replace('_', ' ');
    const trackUrl = route('track.index', { ref: job.reference });
    const msg = [
        `Hello ${job.client_name},`,
        `Update on your Cleofos survey job *${job.reference}* (${job.title}).`,
        `Current status: *${statusLabel}*`,
        job.field_date ? `Field date: ${job.field_date}` : '',
        job.due_date ? `Target completion: ${job.due_date}` : '',
        `Track online: ${trackUrl}`,
    ]
        .filter(Boolean)
        .join('\n');
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
}

export default function AdminJobs({ jobs, filters, nextReference }: JobsPageProps) {
    const { props } = usePage<SharedData>();
    const [search, setSearch] = useState(filters.search ?? '');
    const [showCreate, setShowCreate] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [copiedJobId, setCopiedJobId] = useState<number | null>(null);

    const copyTrackLink = async (job: SurveyJob) => {
        try {
            await navigator.clipboard.writeText(route('track.index', { ref: job.reference }));
            setCopiedJobId(job.id);
            setTimeout(() => setCopiedJobId((cur) => (cur === job.id ? null : cur)), 1800);
        } catch {
            // Clipboard unavailable
        }
    };

    const createForm = useForm<{
        reference: string;
        title: string;
        client_name: string;
        client_email: string;
        client_phone: string;
        service: string;
        district: string;
        coordinates: string;
        status: SurveyJobStatus;
        field_date: string;
        due_date: string;
        notes: string;
        document: File | null;
    }>({
        reference: nextReference,
        title: '',
        client_name: '',
        client_email: '',
        client_phone: '',
        service: site.services[0].title,
        district: '',
        coordinates: '',
        status: 'received',
        field_date: '',
        due_date: '',
        notes: '',
        document: null,
    });

    const editForm = useForm<{
        status: SurveyJobStatus;
        district: string;
        coordinates: string;
        field_date: string;
        due_date: string;
        notes: string;
        public_note: string;
    }>({
        status: 'received',
        district: '',
        coordinates: '',
        field_date: '',
        due_date: '',
        notes: '',
        public_note: '',
    });

    const openEdit = (job: SurveyJob) => {
        if (editingId === job.id) {
            setEditingId(null);
            return;
        }
        setEditingId(job.id);
        editForm.setData({
            status: job.status,
            district: job.district ?? '',
            coordinates: job.coordinates ?? '',
            field_date: job.field_date ?? '',
            due_date: job.due_date ?? '',
            notes: job.notes ?? '',
            public_note: '',
        });
    };

    const submitEdit = (e: FormEvent, job: SurveyJob) => {
        e.preventDefault();
        editForm.patch(route('admin.jobs.update', job.id), {
            preserveScroll: true,
            onSuccess: () => setEditingId(null),
        });
    };

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        router.get(route('admin.jobs.index'), { status: filters.status, search }, { preserveState: true, preserveScroll: true });
    };

    const handleCreate = (e: FormEvent) => {
        e.preventDefault();
        createForm.post(route('admin.jobs.store'), {
            forceFormData: true,
            onSuccess: () => {
                createForm.reset();
                setShowCreate(false);
            },
        });
    };

    const updateStatus = (job: SurveyJob, status: SurveyJobStatus) => {
        router.patch(route('admin.jobs.update', job.id), { status }, { preserveScroll: true });
    };

    const uploadDocument = (job: SurveyJob, file: File) => {
        router.post(route('admin.jobs.update', job.id), { status: job.status, document: file }, { forceFormData: true, preserveScroll: true });
    };

    const remove = (job: SurveyJob) => {
        if (!confirm(`Delete survey job ${job.reference}?`)) return;
        router.delete(route('admin.jobs.destroy', job.id), { preserveScroll: true });
    };

    const inputClass = 'w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-brand-500';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Survey Jobs | Cleofos Operations" />
            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="font-display text-2xl font-bold text-foreground">Survey Jobs</h1>
                        <p className="text-sm text-muted-foreground">Track active claims, coordinates, field dates, and client deliverables.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <form onSubmit={handleSearch} className="flex gap-2">
                            <div className="relative">
                                <Search className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search jobs..."
                                    className="rounded-lg border border-input bg-background py-2 pr-3 pl-9 text-sm outline-none focus:border-brand-500"
                                />
                            </div>
                        </form>
                        <button
                            type="button"
                            onClick={() => setShowCreate((v) => !v)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                        >
                            {showCreate ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                            {showCreate ? 'Close' : 'New Job'}
                        </button>
                    </div>
                </div>

                {props.flash?.success && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                        <CheckCircle2 className="h-4 w-4" />
                        {props.flash.success}
                    </div>
                )}

                {showCreate && (
                    <form onSubmit={handleCreate} className="rounded-2xl border border-brand-200 bg-card p-5 shadow-sm sm:p-6">
                        <h2 className="mb-4 font-semibold text-foreground">Create Survey Job</h2>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-muted-foreground">Reference No.</label>
                                <input
                                    value={createForm.data.reference}
                                    onChange={(e) => createForm.setData('reference', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-muted-foreground">Project Title *</label>
                                <input
                                    required
                                    value={createForm.data.title}
                                    onChange={(e) => createForm.setData('title', e.target.value)}
                                    placeholder="e.g. Gold Claim Survey, Block A"
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-muted-foreground">Service *</label>
                                <select
                                    value={createForm.data.service}
                                    onChange={(e) => createForm.setData('service', e.target.value)}
                                    className={inputClass}
                                >
                                    {site.services.map((s) => (
                                        <option key={s.title} value={s.title}>
                                            {s.title}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-muted-foreground">Client Name *</label>
                                <input
                                    required
                                    value={createForm.data.client_name}
                                    onChange={(e) => createForm.setData('client_name', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-muted-foreground">Client Email *</label>
                                <input
                                    type="email"
                                    required
                                    value={createForm.data.client_email}
                                    onChange={(e) => createForm.setData('client_email', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-muted-foreground">Client Phone</label>
                                <input
                                    value={createForm.data.client_phone}
                                    onChange={(e) => createForm.setData('client_phone', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-muted-foreground">District / Site</label>
                                <input
                                    value={createForm.data.district}
                                    onChange={(e) => createForm.setData('district', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-muted-foreground">Coordinates</label>
                                <input
                                    value={createForm.data.coordinates}
                                    onChange={(e) => createForm.setData('coordinates', e.target.value)}
                                    placeholder="e.g. 18°20′09.6″S 29°54′42.3″E"
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-muted-foreground">Target Due Date</label>
                                <input
                                    type="date"
                                    value={createForm.data.due_date}
                                    onChange={(e) => createForm.setData('due_date', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                        </div>
                        <div className="mt-4 flex justify-end gap-2">
                            <button
                                type="submit"
                                disabled={createForm.processing}
                                className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                            >
                                {createForm.processing ? 'Saving...' : 'Create Job'}
                            </button>
                        </div>
                    </form>
                )}

                {jobs.data.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-sidebar-border bg-card p-10 text-center text-sm text-muted-foreground">
                        No survey jobs created yet.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {jobs.data.map((job) => {
                            const isEditing = editingId === job.id;
                            return (
                                <article key={job.id} className="rounded-2xl border border-sidebar-border/70 bg-card p-5 shadow-xs">
                                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                                        <div className="min-w-0 space-y-1.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-mono text-xs font-bold text-brand-700">{job.reference}</span>
                                                <h2 className="font-semibold text-foreground">{job.title}</h2>
                                                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${badgeClass[job.status]}`}>
                                                    {job.status.replace('_', ' ')}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                {job.client_name} · {job.client_email}
                                                {job.district ? ` · ${job.district}` : ''}
                                                {job.coordinates ? ` · ${job.coordinates}` : ''}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <select
                                                value={job.status}
                                                onChange={(e) => updateStatus(job, e.target.value as SurveyJobStatus)}
                                                aria-label={`Status for ${job.reference}`}
                                                className="rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-semibold capitalize"
                                            >
                                                {STATUSES.map((s) => (
                                                    <option key={s} value={s}>
                                                        {s.replace('_', ' ')}
                                                    </option>
                                                ))}
                                            </select>

                                            {job.client_phone && (
                                                <a
                                                    href={notifyClientWhatsApp(job)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    title="Notify Client on WhatsApp"
                                                    className="inline-flex items-center gap-1 rounded-lg bg-[#25D366] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#20BD5A]"
                                                >
                                                    <WhatsAppIcon className="h-3.5 w-3.5" /> Notify
                                                </a>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => copyTrackLink(job)}
                                                title="Copy client tracking link"
                                                className="inline-flex items-center gap-1 rounded-lg border border-input px-2.5 py-1.5 text-xs font-medium hover:bg-muted"
                                            >
                                                {copiedJobId === job.id ? (
                                                    <>
                                                        <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy className="h-3.5 w-3.5" /> Link
                                                    </>
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => openEdit(job)}
                                                title="Edit Job Details"
                                                className="inline-flex items-center gap-1 rounded-lg border border-input px-2.5 py-1.5 text-xs font-medium hover:bg-muted"
                                            >
                                                <Pencil className="h-3.5 w-3.5" /> Edit
                                            </button>

                                            {job.document_name && (
                                                <a
                                                    href={route('admin.jobs.download', job.id)}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                                                >
                                                    <Download className="h-3.5 w-3.5" /> File
                                                </a>
                                            )}

                                            <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-input px-2.5 py-1.5 text-xs font-medium hover:bg-muted">
                                                <Upload className="h-3.5 w-3.5" />
                                                <span>{job.document_name ? 'Replace' : 'Upload'}</span>
                                                <input
                                                    type="file"
                                                    className="hidden"
                                                    accept=".pdf,.jpg,.jpeg,.png,.dxf,.kml,.kmz,.zip,.doc,.docx"
                                                    onChange={(e) => {
                                                        const file = e.target.files?.[0];
                                                        if (file) uploadDocument(job, file);
                                                    }}
                                                />
                                            </label>

                                            <button
                                                type="button"
                                                onClick={() => remove(job)}
                                                title="Delete"
                                                className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>

                                    {isEditing && (
                                        <form
                                            onSubmit={(e) => submitEdit(e, job)}
                                            className="mt-4 grid gap-3 border-t border-sidebar-border/70 pt-4 sm:grid-cols-2 lg:grid-cols-4"
                                        >
                                            <div>
                                                <label className="mb-1 block text-[11px] font-semibold text-muted-foreground">District</label>
                                                <input
                                                    value={editForm.data.district}
                                                    onChange={(e) => editForm.setData('district', e.target.value)}
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-[11px] font-semibold text-muted-foreground">Coordinates</label>
                                                <input
                                                    value={editForm.data.coordinates}
                                                    onChange={(e) => editForm.setData('coordinates', e.target.value)}
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-[11px] font-semibold text-muted-foreground">Field Date</label>
                                                <input
                                                    type="date"
                                                    value={editForm.data.field_date}
                                                    onChange={(e) => editForm.setData('field_date', e.target.value)}
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-[11px] font-semibold text-muted-foreground">Target Due Date</label>
                                                <input
                                                    type="date"
                                                    value={editForm.data.due_date}
                                                    onChange={(e) => editForm.setData('due_date', e.target.value)}
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div className="sm:col-span-2 lg:col-span-4">
                                                <label className="mb-1 block text-[11px] font-semibold text-muted-foreground">
                                                    Public Timeline Update <span className="font-normal">(visible to client on /track)</span>
                                                </label>
                                                <input
                                                    value={editForm.data.public_note}
                                                    onChange={(e) => editForm.setData('public_note', e.target.value)}
                                                    placeholder="e.g. Fieldwork completed at Block A; preparing declaration..."
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div className="sm:col-span-2 lg:col-span-4">
                                                <label className="mb-1 block text-[11px] font-semibold text-muted-foreground">Internal Notes (staff only)</label>
                                                <textarea
                                                    rows={2}
                                                    value={editForm.data.notes}
                                                    onChange={(e) => editForm.setData('notes', e.target.value)}
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-4">
                                                <button
                                                    type="button"
                                                    onClick={() => setEditingId(null)}
                                                    className="rounded-lg border border-input px-3 py-1.5 text-xs font-semibold hover:bg-muted"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="submit"
                                                    disabled={editForm.processing}
                                                    className="rounded-lg bg-brand-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                                                >
                                                    {editForm.processing ? 'Saving...' : 'Save Details'}
                                                </button>
                                            </div>
                                        </form>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
