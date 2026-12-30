import { WhatsAppIcon } from '@/components/site/whatsapp-button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Enquiry, type EnquiryStatus, type Paginated, type SharedData } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { ArrowRightCircle, CheckCircle2, Download, Mail, Phone, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

interface EnquiriesPageProps {
    enquiries: Paginated<Enquiry>;
    filters: { status: string; search: string };
    counts: Record<'all' | EnquiryStatus, number>;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Enquiries Inbox', href: '/admin/enquiries' },
];

const STATUSES: EnquiryStatus[] = ['new', 'quoted', 'won', 'closed'];

const badgeClass: Record<EnquiryStatus, string> = {
    new: 'bg-amber-100 text-amber-800',
    quoted: 'bg-blue-100 text-blue-800',
    won: 'bg-emerald-100 text-emerald-800',
    closed: 'bg-gray-100 text-gray-700',
};

function toWhatsAppLink(phone: string, name: string) {
    let digits = phone.replace(/\D/g, '');
    if (digits.startsWith('0')) {
        digits = `263${digits.slice(1)}`;
    }
    const text = encodeURIComponent(`Hello ${name}, thank you for contacting Cleofos Mining & Land Surveys.`);
    return `https://wa.me/${digits}?text=${text}`;
}

export default function AdminEnquiries({ enquiries, filters, counts }: EnquiriesPageProps) {
    const { props } = usePage<SharedData>();
    const [search, setSearch] = useState(filters.search ?? '');

    const applyFilters = (nextStatus?: string, nextSearch?: string) => {
        router.get(
            route('admin.enquiries.index'),
            {
                status: nextStatus ?? filters.status,
                search: nextSearch ?? search,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        applyFilters(filters.status, search);
    };

    const updateStatus = (enquiry: Enquiry, status: EnquiryStatus) => {
        router.patch(route('admin.enquiries.update', enquiry.id), { status, notes: enquiry.notes }, { preserveScroll: true });
    };

    const convertToJob = (enquiry: Enquiry) => {
        if (!confirm(`Convert enquiry from ${enquiry.name} into a Survey Job?`)) return;
        router.post(route('admin.enquiries.convert', enquiry.id));
    };

    const remove = (enquiry: Enquiry) => {
        if (!confirm(`Delete enquiry from ${enquiry.name}?`)) return;
        router.delete(route('admin.enquiries.destroy', enquiry.id), { preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Enquiries Inbox — Cleofos Operations" />
            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="font-display text-2xl font-bold text-foreground">Enquiries Inbox</h1>
                        <p className="text-sm text-muted-foreground">Review incoming leads, reply on WhatsApp or email, and convert to survey jobs.</p>
                    </div>
                    <form onSubmit={handleSearch} className="flex gap-2">
                        <div className="relative">
                            <Search className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search enquiries..."
                                className="rounded-lg border border-input bg-background py-2 pr-3 pl-9 text-sm outline-none focus:border-brand-500"
                            />
                        </div>
                        <button type="submit" className="rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-brand-700">
                            Filter
                        </button>
                    </form>
                </div>

                {props.flash?.success && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                        <CheckCircle2 className="h-4 w-4" />
                        {props.flash.success}
                    </div>
                )}

                {/* Status filter tabs */}
                <div className="flex flex-wrap gap-2">
                    {(['all', ...STATUSES] as const).map((tab) => {
                        const active = (filters.status || 'all') === tab;
                        return (
                            <button
                                key={tab}
                                type="button"
                                onClick={() => applyFilters(tab === 'all' ? '' : tab)}
                                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                                    active ? 'bg-ink-900 text-white' : 'bg-muted text-muted-foreground hover:bg-brand-100 hover:text-brand-800'
                                }`}
                            >
                                {tab} ({counts[tab]})
                            </button>
                        );
                    })}
                </div>

                {/* Enquiry list */}
                {enquiries.data.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-sidebar-border bg-card p-10 text-center text-sm text-muted-foreground">
                        No enquiries match your current filter.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {enquiries.data.map((enquiry) => (
                            <article key={enquiry.id} className="rounded-2xl border border-sidebar-border/70 bg-card p-5 shadow-xs">
                                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                                    <div className="min-w-0 flex-1 space-y-2">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <h2 className="font-semibold text-foreground">{enquiry.name}</h2>
                                            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${badgeClass[enquiry.status]}`}>
                                                {enquiry.status}
                                            </span>
                                            {enquiry.service && (
                                                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-medium text-brand-700">
                                                    {enquiry.service}
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                            <span>{enquiry.email}</span>
                                            {enquiry.phone && <span>{enquiry.phone}</span>}
                                            {enquiry.district && <span>District: {enquiry.district}</span>}
                                            {enquiry.scale && <span>Scale: {enquiry.scale}</span>}
                                        </div>

                                        <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/85">{enquiry.message}</p>

                                        {enquiry.attachment_name && (
                                            <a
                                                href={route('admin.enquiries.download', enquiry.id)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                                            >
                                                <Download className="h-3.5 w-3.5" />
                                                {enquiry.attachment_name}
                                            </a>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2 lg:flex-col lg:items-end">
                                        <select
                                            value={enquiry.status}
                                            onChange={(e) => updateStatus(enquiry, e.target.value as EnquiryStatus)}
                                            aria-label={`Status for ${enquiry.name}`}
                                            className="rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-semibold capitalize"
                                        >
                                            {STATUSES.map((s) => (
                                                <option key={s} value={s}>
                                                    {s}
                                                </option>
                                            ))}
                                        </select>

                                        <div className="flex flex-wrap gap-1.5">
                                            <a
                                                href={`mailto:${enquiry.email}`}
                                                title="Reply via Email"
                                                className="inline-flex items-center gap-1 rounded-lg border border-input px-2.5 py-1.5 text-xs font-medium hover:bg-muted"
                                            >
                                                <Mail className="h-3.5 w-3.5" />
                                            </a>
                                            {enquiry.phone && (
                                                <>
                                                    <a
                                                        href={`tel:${enquiry.phone.replace(/\s+/g, '')}`}
                                                        title="Call"
                                                        className="inline-flex items-center gap-1 rounded-lg border border-input px-2.5 py-1.5 text-xs font-medium hover:bg-muted"
                                                    >
                                                        <Phone className="h-3.5 w-3.5" />
                                                    </a>
                                                    <a
                                                        href={toWhatsAppLink(enquiry.phone, enquiry.name)}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        title="Reply on WhatsApp"
                                                        className="inline-flex items-center gap-1 rounded-lg bg-[#25D366] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#20BD5A]"
                                                    >
                                                        <WhatsAppIcon className="h-3.5 w-3.5" />
                                                    </a>
                                                </>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => convertToJob(enquiry)}
                                                title="Convert to Survey Job"
                                                className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
                                            >
                                                <ArrowRightCircle className="h-3.5 w-3.5" /> Job
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => remove(enquiry)}
                                                title="Delete"
                                                className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
