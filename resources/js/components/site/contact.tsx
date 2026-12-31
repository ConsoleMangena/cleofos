import { useForm, usePage } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { ArrowLeft, ArrowRight, Award, Check, CheckCircle2, Copy, Mail, MapPin, Paperclip, Phone, Send, X } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { site } from '../../data/site';
import type { SharedData } from '../../types';
import SectionHeading from './section-heading';
import { WhatsAppIcon, buildWhatsAppUrl } from './whatsapp-button';

interface ContactDetail {
    icon: LucideIcon;
    label: string;
    value: string;
    href?: string;
    copyValue?: string;
}

interface ContactProps {
    selectedService?: { title: string };
}

type ContactFormData = {
    name: string;
    email: string;
    phone: string;
    service: string;
    district: string;
    scale: string;
    message: string;
    website: string;
    attachment: File | null;
};

type ContactField = keyof ContactFormData;

const allowedFiles = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'dxf', 'kml', 'kmz', 'zip'];
const projectFields = ['service', 'district', 'scale', 'message', 'attachment'];

export default function Contact({ selectedService }: ContactProps) {
    const { props } = usePage<SharedData>();
    const flashSuccess = props.flash?.success;

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const headingRef = useRef<HTMLHeadingElement>(null);
    const [step, setStep] = useState<1 | 2>(1);
    const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
    const [submittedLocally, setSubmittedLocally] = useState(false);

    const { data, setData, post, processing, errors, reset, clearErrors, setError } = useForm<ContactFormData>({
        name: '',
        email: '',
        phone: '',
        service: selectedService?.title ?? '',
        district: '',
        scale: '',
        message: '',
        website: '',
        attachment: null,
    });

    const fieldErrorId = (field: ContactField) => `contact-${field}-error`;
    const fieldA11yProps = (field: ContactField) => ({
        'aria-invalid': errors[field] ? true : undefined,
        'aria-describedby': errors[field] ? fieldErrorId(field) : undefined,
    });
    const renderFieldError = (field: ContactField) => {
        const message = errors[field];
        return message ? (
            <p id={fieldErrorId(field)} role="alert" className="mt-1 text-xs text-red-600">
                {message}
            </p>
        ) : null;
    };

    useEffect(() => {
        if (selectedService) {
            setData('service', selectedService.title);
            setStep(1);
            setSubmittedLocally(false);
        }
    }, [selectedService, setData]);

    const details: ContactDetail[] = [
        {
            icon: MapPin,
            label: 'Office Address',
            value: site.contact.address,
            copyValue: site.contact.address,
        },
        {
            icon: Phone,
            label: 'Phone',
            value: site.contact.phones.join('  /  '),
            href: `tel:${site.contact.phones[0].replace(/\s+/g, '')}`,
            copyValue: site.contact.phones[0],
        },
        {
            icon: Mail,
            label: 'General enquiries',
            value: site.contact.email,
            href: `mailto:${site.contact.email}`,
            copyValue: site.contact.email,
        },
        {
            icon: Award,
            label: 'AMSZ Registration',
            value: `No. ${site.contact.amsz}`,
            copyValue: site.contact.amsz,
        },
    ];

    const handleCopy = async (label: string, text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedLabel(label);
            setTimeout(() => setCopiedLabel((current) => (current === label ? null : current)), 1800);
        } catch {
            // Clipboard API may be unavailable in non-HTTPS contexts
        }
    };

    function showStep(next: 1 | 2) {
        setStep(next);
        requestAnimationFrame(() => {
            headingRef.current?.focus({ preventScroll: true });
            headingRef.current?.scrollIntoView({ block: 'start' });
        });
    }

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (processing) return;
        clearErrors();
        setSubmittedLocally(false);

        if (step === 1) {
            const file = data.attachment;
            const invalidFile = file && (file.size > 10 * 1024 * 1024 || !allowedFiles.some((ext) => file.name.toLowerCase().endsWith(`.${ext}`)));
            if (invalidFile) setError('attachment', 'Choose a listed file type no larger than 10 MB.');
            if (!data.message.trim()) {
                setError('message', 'Describe the survey you need.');
                document.getElementById('contact-message')?.focus();
                return;
            }
            if (invalidFile) {
                fileInputRef.current?.focus();
                return;
            }
            showStep(2);
            return;
        }

        if (!data.name.trim()) {
            setError('name', 'Enter your full name.');
            document.getElementById('contact-name')?.focus();
            return;
        }

        post(route('enquiries.store'), {
            forceFormData: true,
            preserveScroll: true,
            onError: (validationErrors) => {
                showStep(projectFields.some((field) => validationErrors[field]) ? 1 : 2);
            },
            onSuccess: () => {
                reset('name', 'email', 'phone', 'service', 'district', 'scale', 'message', 'website', 'attachment');
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
                setSubmittedLocally(true);
                showStep(1);
            },
        });
    };

    const handleWhatsAppEnquiry = () => {
        const lines = [
            'Hello Cleofos Mining & Land Surveys,',
            data.name ? `Name: ${data.name}` : '',
            data.phone ? `Phone: ${data.phone}` : '',
            data.service ? `Service: ${data.service}` : '',
            data.district ? `Location: ${data.district}` : '',
            data.scale ? `Scale/Claims: ${data.scale}` : '',
            data.message ? `Project details: ${data.message}` : 'I would like to enquire about your surveying services.',
        ].filter(Boolean);
        window.open(buildWhatsAppUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
    };

    const inputClass =
        'min-w-0 w-full scroll-my-28 rounded-lg border border-brand-200 bg-brand-50/30 px-3 py-2.5 text-base sm:text-sm text-ink-900 outline-none placeholder:text-ink-900/70 focus:border-brand-600 focus:bg-white focus:ring-3 focus:ring-brand-200/60';
    const labelClass = 'mb-1.5 block text-xs font-bold tracking-wider text-ink-900/80 uppercase';

    return (
        <section id="contact" className="bg-brand-50/60 relative overflow-hidden py-12 sm:py-16 lg:py-20">
            <div className="bg-survey-dots pointer-events-none absolute inset-0 opacity-60" />

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <SectionHeading
                    eyebrow="Contact & Quote"
                    title="Request a survey quote"
                    description="Tell us about your project, then add your contact details so we can reply."
                />

                <div className="mt-8 grid grid-cols-1 items-start gap-8 sm:mt-12 sm:gap-10 lg:grid-cols-12">
                    {/* Left contact info & map */}
                    <div className="min-w-0 space-y-4 lg:col-span-5">
                        {details.map((detail) => {
                            const isCopied = copiedLabel === detail.label;
                            return (
                                <div
                                    key={detail.label}
                                    className="group border-brand-100 hover:border-brand-200 hover:shadow-brand-100/70 flex items-center justify-between gap-4 rounded-2xl border bg-white p-4 shadow-xs transition-all hover:shadow-md sm:p-5"
                                >
                                    <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                                        <div className="bg-brand-50 text-brand-700 ring-brand-100 group-hover:bg-brand-600 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 transition-colors group-hover:text-white sm:h-12 sm:w-12">
                                            <detail.icon className="h-5 w-5" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-ink-900/70 text-xs font-bold tracking-[0.16em] uppercase">{detail.label}</p>
                                            {detail.href ? (
                                                <a
                                                    href={detail.href}
                                                    className="text-ink-900 hover:text-brand-700 block text-sm font-semibold [overflow-wrap:anywhere] sm:text-base"
                                                >
                                                    {detail.value}
                                                </a>
                                            ) : (
                                                <p className="text-ink-900 text-sm font-semibold [overflow-wrap:anywhere] sm:text-base">
                                                    {detail.value}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    {detail.copyValue && (
                                        <button
                                            type="button"
                                            onClick={() => handleCopy(detail.label, detail.copyValue!)}
                                            aria-label={`Copy ${detail.label}`}
                                            title={isCopied ? 'Copied' : `Copy ${detail.label}`}
                                            className="border-brand-100 bg-brand-50/50 text-ink-900/70 hover:border-brand-200 hover:bg-brand-100 hover:text-brand-700 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors"
                                        >
                                            {isCopied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                                        </button>
                                    )}
                                </div>
                            );
                        })}

                        <div className="border-ink-900/10 bg-ink-900 shadow-ink-900/10 rounded-2xl border p-5 text-white shadow-lg sm:p-6">
                            <p className="text-gold-400 text-xs font-bold tracking-[0.2em] uppercase">Direct Call &amp; WhatsApp</p>
                            <p className="text-brand-100/80 mt-2 text-sm leading-relaxed">
                                Prefer to speak directly with our team? Call or message us on WhatsApp below.
                            </p>
                            <div className="mt-4 flex flex-wrap gap-2.5">
                                {site.contact.phones.map((number) => (
                                    <a
                                        key={number}
                                        href={`tel:${number.replace(/\s+/g, '')}`}
                                        className="hover:bg-gold-500 hover:text-ink-900 hover:ring-gold-500 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/15 transition-colors"
                                    >
                                        <Phone className="h-3.5 w-3.5" />
                                        {number}
                                    </a>
                                ))}
                                <a
                                    href={buildWhatsAppUrl()}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 rounded-full bg-[#0E7A6D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#096956]"
                                >
                                    <WhatsAppIcon className="h-3.5 w-3.5" />
                                    WhatsApp
                                </a>
                            </div>
                        </div>

                        {/* Interactive Kadoma office map */}
                        <div className="border-brand-100 overflow-hidden rounded-2xl border bg-white shadow-xs">
                            <div className="border-brand-100 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
                                <span className="text-ink-900 inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase">
                                    <MapPin className="text-brand-600 h-3.5 w-3.5" />
                                    Find Us in Kadoma
                                </span>
                                <a
                                    href="https://www.google.com/maps/search/?api=1&query=-18.336002872163903,29.911763703318545"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-brand-700 text-xs font-semibold hover:underline"
                                >
                                    Open in Google Maps →
                                </a>
                            </div>
                            <iframe
                                title="Cleofos office location in Kadoma, Zimbabwe — Google Maps"
                                src="https://www.google.com/maps?q=-18.336002872163903,29.911763703318545&z=16&output=embed"
                                loading="lazy"
                                className="h-64 w-full border-0 sm:h-80"
                            />
                        </div>
                    </div>

                    {/* Right structured enquiry / quote form */}
                    <form
                        onSubmit={handleSubmit}
                        aria-labelledby="quote-step"
                        onChange={() => setSubmittedLocally(false)}
                        className="border-brand-100 shadow-brand-100/60 order-first min-w-0 rounded-2xl border bg-white p-4 shadow-xl sm:p-8 lg:order-last lg:col-span-7 lg:p-10"
                    >
                        {/* Honeypot — invisible to humans; bots that fill it are silently discarded server-side */}
                        <div aria-hidden="true" className="absolute top-0 -left-[9999px] h-px w-px overflow-hidden">
                            <label htmlFor="contact-website">Website</label>
                            <input
                                id="contact-website"
                                type="text"
                                name="website"
                                tabIndex={-1}
                                autoComplete="off"
                                value={data.website}
                                onChange={(e) => setData('website', e.target.value)}
                            />
                        </div>
                        <h3
                            id="quote-step"
                            tabIndex={-1}
                            ref={headingRef}
                            className="font-display text-ink-900 scroll-mt-32 text-2xl font-bold outline-none sm:text-3xl"
                        >
                            <span className="text-brand-700 mb-2 block font-sans text-xs font-bold tracking-widest uppercase">Step {step} of 2</span>
                            {step === 1 ? 'Your project' : 'Your contact details'}
                        </h3>
                        <div aria-hidden="true" className="mt-4 flex gap-2">
                            <div className="bg-gold-500 h-1 flex-1" />
                            <div className={`h-1 flex-1 ${step === 2 ? 'bg-gold-500' : 'bg-brand-100'}`} />
                        </div>

                        {submittedLocally && (
                            <div
                                role="status"
                                className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
                            >
                                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                                <div>
                                    <p className="font-semibold">Enquiry received!</p>
                                    <p className="mt-0.5 text-xs text-emerald-800">
                                        {flashSuccess || 'Thank you! Your enquiry has been saved and our team will respond shortly.'}
                                    </p>
                                </div>
                            </div>
                        )}

                        <div className="mt-6 grid grid-cols-1 gap-5">
                            <fieldset hidden={step !== 2} disabled={step !== 2 || processing} className="min-w-0 space-y-4">
                                <legend className="sr-only">Contact details</legend>
                                <p className="border-gold-500 text-ink-900/80 mb-4 border-l-2 pl-3 text-sm [overflow-wrap:anywhere]">
                                    <strong>{data.service || 'Survey enquiry'}</strong>
                                    {data.district && ` · ${data.district}`}
                                    <span className="mt-1 line-clamp-3 block">{data.message}</span>
                                    {data.attachment && <span className="mt-1 block text-xs">Attached: {data.attachment.name}</span>}
                                </p>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="contact-name" className={labelClass}>
                                            Full Name *
                                        </label>
                                        <input
                                            id="contact-name"
                                            {...fieldA11yProps('name')}
                                            autoComplete="name"
                                            maxLength={120}
                                            required
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            className={inputClass}
                                            placeholder="Your name"
                                        />
                                        {renderFieldError('name')}
                                    </div>
                                    <div>
                                        <label htmlFor="contact-email" className={labelClass}>
                                            Email Address *
                                        </label>
                                        <input
                                            id="contact-email"
                                            {...fieldA11yProps('email')}
                                            autoComplete="email"
                                            maxLength={160}
                                            type="email"
                                            required
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            className={inputClass}
                                            placeholder="you@example.com"
                                        />
                                        {renderFieldError('email')}
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="contact-phone" className={labelClass}>
                                        Phone <span className="text-ink-900/70 font-normal normal-case">(optional)</span>
                                    </label>
                                    <input
                                        id="contact-phone"
                                        {...fieldA11yProps('phone')}
                                        autoComplete="tel"
                                        maxLength={40}
                                        type="tel"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        className={inputClass}
                                        placeholder="e.g. 077 000 0000"
                                    />
                                    {renderFieldError('phone')}
                                </div>
                            </fieldset>

                            <fieldset hidden={step !== 1} disabled={step !== 1 || processing} className="min-w-0 space-y-4">
                                <legend className="sr-only">Project details</legend>
                                <div className="min-w-0">
                                    <label htmlFor="contact-service" className={labelClass}>
                                        Service Needed
                                    </label>
                                    <select
                                        id="contact-service"
                                        {...fieldA11yProps('service')}
                                        value={data.service}
                                        onChange={(e) => setData('service', e.target.value)}
                                        className={inputClass}
                                    >
                                        <option value="">Select a service or leave blank</option>
                                        {site.services.map((item) => (
                                            <option key={item.title} value={item.title}>
                                                {item.title}
                                            </option>
                                        ))}
                                    </select>
                                    {renderFieldError('service')}
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="contact-district" className={labelClass}>
                                            District / Site Location
                                        </label>
                                        <input
                                            id="contact-district"
                                            {...fieldA11yProps('district')}
                                            maxLength={120}
                                            value={data.district}
                                            onChange={(e) => setData('district', e.target.value)}
                                            className={inputClass}
                                            placeholder="e.g. Kadoma, Chegutu, Chakari"
                                        />
                                        {renderFieldError('district')}
                                    </div>
                                    <div>
                                        <label htmlFor="contact-scale" className={labelClass}>
                                            Claims / Area Size
                                        </label>
                                        <input
                                            id="contact-scale"
                                            {...fieldA11yProps('scale')}
                                            maxLength={120}
                                            value={data.scale}
                                            onChange={(e) => setData('scale', e.target.value)}
                                            className={inputClass}
                                            placeholder="e.g. 2 mining claims / 5 ha"
                                        />
                                        {renderFieldError('scale')}
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="contact-message" className={labelClass}>
                                        Project Details *
                                    </label>
                                    <textarea
                                        id="contact-message"
                                        {...fieldA11yProps('message')}
                                        maxLength={4000}
                                        required
                                        rows={4}
                                        value={data.message}
                                        onChange={(e) => setData('message', e.target.value)}
                                        className={inputClass}
                                        placeholder="Tell us about your site location, survey type, and timeline..."
                                    />
                                    {renderFieldError('message')}
                                </div>

                                {/* Optional file attachment */}
                                <div>
                                    <label htmlFor="contact-attachment" className={labelClass}>
                                        Supporting document <span className="text-ink-900/75 font-normal normal-case">(optional, up to 10 MB)</span>
                                    </label>
                                    <div className="border-brand-200 bg-brand-50/30 flex flex-wrap items-center gap-3 rounded-xl border border-dashed px-4 py-3">
                                        <Paperclip className="text-brand-600 h-4 w-4 shrink-0" />
                                        <input
                                            ref={fileInputRef}
                                            id="contact-attachment"
                                            {...fieldA11yProps('attachment')}
                                            type="file"
                                            accept={allowedFiles.map((ext) => `.${ext}`).join(',')}
                                            onChange={(e) => {
                                                setData('attachment', e.target.files?.[0] ?? null);
                                                clearErrors('attachment');
                                            }}
                                            className="text-ink-900/70 file:bg-brand-100 file:text-brand-700 hover:file:bg-brand-200 w-0 min-w-0 flex-1 scroll-my-28 text-xs file:mr-3 file:rounded-lg file:border-0 file:px-3 file:py-2 file:text-xs file:font-semibold"
                                        />
                                        {data.attachment && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setData('attachment', null);
                                                    clearErrors('attachment');
                                                    if (fileInputRef.current) fileInputRef.current.value = '';
                                                }}
                                                aria-label="Remove attachment"
                                                className="text-ink-900/70 hover:bg-brand-100 hover:text-ink-900 rounded-lg p-1"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                    <p className="text-ink-900/75 mt-1.5 text-xs">{allowedFiles.join(', ').toUpperCase()}</p>
                                    {renderFieldError('attachment')}
                                </div>
                            </fieldset>

                            <div className="flex flex-wrap items-center justify-between gap-3">
                                {step === 2 && (
                                    <button
                                        type="button"
                                        onClick={() => showStep(1)}
                                        disabled={processing}
                                        className="text-brand-700 inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline disabled:opacity-60"
                                    >
                                        <ArrowLeft className="size-4" /> Back
                                    </button>
                                )}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-gold-400 text-ink-900 hover:bg-gold-500 ml-auto inline-flex min-h-12 scroll-my-28 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-bold disabled:opacity-60 sm:px-6"
                                >
                                    {step === 1 ? (
                                        <>
                                            Continue <ArrowRight className="size-4" />
                                        </>
                                    ) : (
                                        <>
                                            <Send className="size-4" /> {processing ? 'Sending…' : 'Send request'}
                                        </>
                                    )}
                                </button>
                            </div>
                            <div className="border-brand-100 border-t pt-3 text-center">
                                <button
                                    type="button"
                                    onClick={handleWhatsAppEnquiry}
                                    className="inline-flex min-h-11 items-center justify-center gap-2 text-sm font-semibold text-[#096956] hover:underline"
                                >
                                    <WhatsAppIcon className="h-4 w-4" /> Send via WhatsApp
                                </button>
                                {data.attachment && <p className="text-ink-900/70 text-xs">Attach your file separately in WhatsApp.</p>}
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </section>
    );
}
