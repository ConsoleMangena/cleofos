import { cn } from '@/lib/utils';
import { useForm, usePage } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { ArrowLeft, ArrowRight, Award, Check, CheckCircle2, Copy, Mail, MapPin, Paperclip, Phone, Send, X } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { site } from '../../data/site';
import type { SharedData } from '../../types';
import Cta from './cta';
import SectionHeading from './section-heading';
import { WhatsAppIcon, buildWhatsAppUrl } from './whatsapp-button';

interface ContactDetailLine {
    value: string;
    href: string;
    copyValue: string;
}

interface ContactDetail {
    icon: LucideIcon;
    label: string;
    value?: string;
    href?: string;
    copyValue?: string;
    lines?: ContactDetailLine[];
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

/** Feedback for the copy buttons: success widens the button to read "Copied". */
type CopyFeedback = { label: string; status: 'copied' | 'unavailable' };

/** A send that never reached a validation error or a success response. */
type SendFailure = 'offline' | 'failed';

const allowedFiles = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'dxf', 'kml', 'kmz', 'zip'];
/** The fields that belong to the project step, so a 422 can route back to it. */
const projectFields: ContactField[] = ['service', 'district', 'scale', 'message', 'attachment'];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const maxAttachmentBytes = 10 * 1024 * 1024;
const copyFeedbackMs = 1800;
const mapEmbedSrc = 'https://www.google.com/maps?q=-18.336002872163903,29.911763703318545&z=16&output=embed';
const mapLinkHref = 'https://www.google.com/maps/search/?api=1&query=-18.336002872163903,29.911763703318545';

function getAttachmentError(file: File | null): string | null {
    if (!file) return null;
    const tooLarge = file.size > maxAttachmentBytes;
    const badType = !allowedFiles.some((ext) => file.name.toLowerCase().endsWith(`.${ext}`));
    return tooLarge || badType ? 'Choose a listed file type no larger than 10 MB.' : null;
}

export default function Contact({ selectedService }: ContactProps) {
    const { props } = usePage<SharedData>();
    const flashSuccess = props.flash?.success;
    const successMessage = flashSuccess || 'Thank you! Your enquiry has been saved and our team will respond shortly.';

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const headingRef = useRef<HTMLHeadingElement>(null);
    const confirmationRef = useRef<HTMLDivElement>(null);
    const copyTimeoutRef = useRef<number | null>(null);

    const [step, setStep] = useState<1 | 2>(1);
    const [copyFeedback, setCopyFeedback] = useState<CopyFeedback | null>(null);
    const [submittedLocally, setSubmittedLocally] = useState(false);
    const [sendFailure, setSendFailure] = useState<SendFailure | null>(null);
    const [mapLoaded, setMapLoaded] = useState(false);
    const [whatsappOpened, setWhatsappOpened] = useState(false);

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
            // Choosing a service elsewhere on the page starts a new enquiry.
            setSubmittedLocally(false);
            setSendFailure(null);
        }
    }, [selectedService, setData]);

    // The copy feedback timer must not fire into an unmounted component.
    useEffect(
        () => () => {
            if (copyTimeoutRef.current !== null) window.clearTimeout(copyTimeoutRef.current);
        },
        [],
    );

    // Success is announced by the permanent live region, and focus moves to the
    // confirmation panel so the outcome is not only visual.
    useEffect(() => {
        if (!submittedLocally) return;
        requestAnimationFrame(() => {
            confirmationRef.current?.focus({ preventScroll: true });
            confirmationRef.current?.scrollIntoView({ block: 'start' });
        });
    }, [submittedLocally]);

    const details: ContactDetail[] = [
        {
            icon: MapPin,
            label: 'Office address',
            value: site.contact.address,
            copyValue: site.contact.address,
        },
        {
            icon: Phone,
            label: 'Phone',
            // Each number gets its own tel link and copy action so neither is misleading.
            // Dialling uses the E.164 form; the visible label stays the readable one.
            lines: site.contact.phones.map((number, index) => ({
                value: number,
                href: `tel:${site.contact.tel[index]}`,
                copyValue: number,
            })),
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
            label: 'AMSZ registration',
            value: `No. ${site.contact.amsz}`,
            copyValue: site.contact.amsz,
        },
    ];

    const showCopyFeedback = (label: string, status: CopyFeedback['status']) => {
        if (copyTimeoutRef.current !== null) window.clearTimeout(copyTimeoutRef.current);
        setCopyFeedback({ label, status });
        copyTimeoutRef.current = window.setTimeout(() => {
            setCopyFeedback((current) => (current && current.label === label ? null : current));
            copyTimeoutRef.current = null;
        }, copyFeedbackMs);
    };

    const handleCopy = async (label: string, text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            showCopyFeedback(label, 'copied');
        } catch {
            // No clipboard API in non-HTTPS contexts, and some browsers refuse.
            showCopyFeedback(label, 'unavailable');
        }
    };

    function showStep(next: 1 | 2) {
        setStep(next);
        setSendFailure(null);
        requestAnimationFrame(() => {
            headingRef.current?.focus({ preventScroll: true });
            headingRef.current?.scrollIntoView({ block: 'start' });
        });
    }

    // Step 1: name and email are required; the email must be a valid format.
    // Errors are set for every invalid field, then focus moves to the first invalid field in DOM order.
    const validateContactStep = (): boolean => {
        const nameError = data.name.trim() ? null : 'Enter your full name.';
        const email = data.email.trim();
        const emailError = !email ? 'Enter your email address.' : !emailPattern.test(email) ? 'Enter a valid email address.' : null;
        if (nameError) setError('name', nameError);
        if (emailError) setError('email', emailError);
        if (nameError) {
            document.getElementById('contact-name')?.focus();
            return false;
        }
        if (emailError) {
            document.getElementById('contact-email')?.focus();
            return false;
        }
        return true;
    };

    // Step 2: the project message is required; an attachment (if any) must match the type and size rules.
    const validateProjectStep = (): boolean => {
        const messageError = data.message.trim() ? null : 'Describe the survey you need.';
        const fileError = getAttachmentError(data.attachment);
        if (messageError) setError('message', messageError);
        if (fileError) setError('attachment', fileError);
        if (messageError) {
            document.getElementById('contact-message')?.focus();
            return false;
        }
        if (fileError) {
            fileInputRef.current?.focus();
            return false;
        }
        return true;
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (processing) return;
        clearErrors();
        setSendFailure(null);

        if (step === 1) {
            if (validateContactStep()) showStep(2);
            return;
        }

        if (!validateProjectStep()) return;

        /*
         * useForm().post() returns void (no promise), so a transport failure cannot be
         * caught with .catch(). onFinish runs for every outcome, including a 429, a 419,
         * a 500 and a dropped connection, so "finished without a validation error and
         * without a success" is the failure signal. Never leave a silent no-op.
         */
        let settled = false;
        post(route('enquiries.store'), {
            forceFormData: true,
            preserveScroll: true,
            onError: (validationErrors) => {
                settled = true;
                // Server errors are preserved as-is; only the step choice changes so they are visible.
                showStep(projectFields.some((field) => validationErrors[field]) ? 2 : 1);
            },
            onSuccess: () => {
                settled = true;
                reset('name', 'email', 'phone', 'service', 'district', 'scale', 'message', 'website', 'attachment');
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
                setWhatsappOpened(false);
                setSendFailure(null);
                setSubmittedLocally(true);
            },
            onFinish: () => {
                if (!settled) setSendFailure(navigator.onLine === false ? 'offline' : 'failed');
            },
        });
    };

    // Only the explicit "Send another enquiry" clears the confirmation.
    const handleSendAnother = () => {
        setSubmittedLocally(false);
        setSendFailure(null);
        setWhatsappOpened(false);
        clearErrors();
        reset();
        if (fileInputRef.current) fileInputRef.current.value = '';
        showStep(1);
    };

    const handleWhatsAppEnquiry = () => {
        const lines = [
            'Hello Cleofos Mining & Land Surveys,',
            data.name ? `Name: ${data.name}` : '',
            data.phone ? `Phone: ${data.phone}` : '',
            data.service ? `Service: ${data.service}` : '',
            data.district ? `Location: ${data.district}` : '',
            data.scale ? `Claims or area size: ${data.scale}` : '',
            data.message ? `Project details: ${data.message}` : 'I would like to enquire about your surveying services.',
        ].filter(Boolean);
        window.open(buildWhatsAppUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
        setWhatsappOpened(true);
    };

    const inputClass =
        'min-w-0 w-full scroll-my-28 rounded-lg border border-brand-400 bg-brand-50 px-3 py-2.5 text-base text-ink-900 outline-none placeholder:text-ink-900/45 focus:border-brand-700 focus:bg-white focus:ring-3 focus:ring-brand-600/60 sm:text-sm';
    const labelClass = 'mb-1.5 block text-xs font-bold tracking-eyebrow text-ink-900/80 uppercase';
    const optionalHintClass = 'text-ink-900/70 font-normal normal-case';
    const copyButtonClass =
        'border-brand-400 bg-brand-50 text-ink-900/80 hover:border-brand-500 hover:bg-brand-100 hover:text-brand-700 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition-colors';

    const renderCopyButton = (label: string, text: string, description: string) => {
        const feedback = copyFeedback && copyFeedback.label === label ? copyFeedback.status : null;
        return (
            <button
                type="button"
                onClick={() => void handleCopy(label, text)}
                aria-label={description}
                title={feedback === 'copied' ? 'Copied' : description}
                className={cn(
                    copyButtonClass,
                    'focus-visible:ring-brand-600/60 focus-visible:ring-3 focus-visible:outline-none',
                    feedback && 'w-auto gap-1.5 px-2.5',
                )}
            >
                {feedback === 'copied' && <Check aria-hidden="true" className="text-success size-4" />}
                {feedback === null && <Copy aria-hidden="true" className="size-4" />}
                {feedback === 'copied' && <span className="text-xs font-semibold">Copied</span>}
                {feedback === 'unavailable' && <span className="text-xs font-semibold">Copy unavailable</span>}
            </button>
        );
    };

    return (
        <section id="contact" className="bg-brand-50/60 relative overflow-hidden py-12 sm:py-16 lg:py-20">
            <div className="bg-survey-dots pointer-events-none absolute inset-0 opacity-60" />

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <SectionHeading
                    eyebrow="Contact and quote"
                    title="Request a survey quote"
                    description="Add your contact details first, then tell us about the project so we can reply."
                />

                <div className="mt-8 grid grid-cols-1 items-start gap-8 sm:mt-12 sm:gap-10 lg:grid-cols-12">
                    {/* Left contact info & map */}
                    <div className="min-w-0 space-y-4 lg:col-span-5">
                        <p className="sr-only" role="status" aria-live="polite">
                            {copyFeedback ? (copyFeedback.status === 'copied' ? `Copied ${copyFeedback.label}` : 'Copy unavailable') : ''}
                        </p>
                        {details.map((detail) => {
                            const lineCopy = detail.copyValue;
                            return (
                                <div
                                    key={detail.label}
                                    className="group border-brand-100 hover:border-brand-200 hover:shadow-brand-100/70 flex items-center justify-between gap-4 rounded-2xl border bg-white p-4 shadow-xs transition-all hover:shadow-md sm:p-5"
                                >
                                    <div className="flex min-w-0 flex-1 items-center gap-3.5 sm:gap-4">
                                        <div className="bg-brand-50 text-brand-700 ring-brand-100 group-hover:bg-brand-600 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 transition-colors group-hover:text-white sm:h-12 sm:w-12">
                                            <detail.icon aria-hidden="true" className="size-5" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-ink-900/70 tracking-eyebrow text-xs font-bold uppercase">{detail.label}</p>
                                            {detail.lines ? (
                                                <ul className="mt-1 space-y-1.5">
                                                    {detail.lines.map((line) => (
                                                        <li key={line.value} className="flex items-center justify-between gap-3">
                                                            <a
                                                                href={line.href}
                                                                aria-label={`Call ${line.value}`}
                                                                className="text-ink-900 hover:text-brand-700 block text-sm font-semibold [overflow-wrap:anywhere] sm:text-base"
                                                            >
                                                                {line.value}
                                                            </a>
                                                            {renderCopyButton(line.value, line.copyValue, `Copy phone number ${line.value}`)}
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : detail.href ? (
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
                                    {!detail.lines && lineCopy && renderCopyButton(detail.label, lineCopy, `Copy ${detail.label}`)}
                                </div>
                            );
                        })}

                        <div className="border-ink-900/10 bg-ink-900 shadow-ink-900/10 rounded-2xl border p-5 text-white shadow-lg sm:p-6">
                            <p className="text-gold-400 tracking-eyebrow text-xs font-bold uppercase">Direct call and WhatsApp</p>
                            <p className="text-brand-100/80 mt-2 text-sm leading-relaxed">
                                Prefer to speak directly with our team? Call or message us on WhatsApp below.
                            </p>
                            <div className="mt-4 flex flex-wrap gap-2.5">
                                {site.contact.phones.map((number, index) => (
                                    <a
                                        key={number}
                                        href={`tel:${site.contact.tel[index]}`}
                                        className="hover:bg-gold-500 hover:text-ink-900 hover:ring-gold-500 inline-flex min-h-11 items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/15 transition-colors"
                                    >
                                        <Phone aria-hidden="true" className="size-3.5" />
                                        {number}
                                    </a>
                                ))}
                                <a
                                    href={buildWhatsAppUrl()}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-whatsapp-dark hover:bg-whatsapp-dark/85 inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white transition-colors"
                                >
                                    <WhatsAppIcon className="size-3.5" />
                                    WhatsApp
                                </a>
                            </div>
                        </div>

                        {/* Office map, mounted only when asked so a swipe keeps scrolling */}
                        <div className="border-brand-100 overflow-hidden rounded-2xl border bg-white shadow-xs">
                            <div className="border-brand-100 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
                                <span className="text-ink-900 tracking-eyebrow inline-flex items-center gap-2 text-xs font-bold uppercase">
                                    <MapPin aria-hidden="true" className="text-brand-600 size-3.5" />
                                    Find us in Kadoma
                                </span>
                                <a
                                    href={mapLinkHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-brand-700 text-xs font-semibold hover:underline"
                                >
                                    Open in Google Maps <span aria-hidden="true">→</span>
                                </a>
                            </div>
                            {mapLoaded ? (
                                <iframe
                                    title="Cleofos office location in Kadoma, Zimbabwe (Google Maps)"
                                    src={mapEmbedSrc}
                                    loading="lazy"
                                    className="h-56 w-full border-0 [filter:saturate(0.6)] sm:h-72"
                                />
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setMapLoaded(true)}
                                    className="text-ink-900 focus-visible:ring-brand-600/60 bg-brand-50/60 hover:bg-brand-100 flex h-56 w-full flex-col items-center justify-center gap-1.5 px-6 text-center transition-colors focus-visible:ring-3 focus-visible:outline-none focus-visible:ring-inset sm:h-72"
                                >
                                    <MapPin aria-hidden="true" className="text-brand-700 size-5" />
                                    <span className="text-sm font-semibold">Load map</span>
                                    <span className="text-ink-900/70 max-w-[14rem] text-xs leading-relaxed">
                                        The Google map loads only after you tap, so it uses mobile data when you choose.
                                    </span>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Right structured enquiry / quote form */}
                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        aria-labelledby="quote-step"
                        className="border-brand-100 shadow-brand-100/60 order-first min-w-0 rounded-2xl border bg-white p-4 shadow-xl sm:p-8 lg:order-last lg:col-span-7 lg:p-10"
                    >
                        {/* Honeypot: invisible to humans; bots that fill it are silently discarded server-side */}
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
                            <span className="text-brand-700 tracking-eyebrow mb-2 block font-sans text-xs font-bold uppercase">
                                {submittedLocally ? 'Quote request sent' : `Step ${step} of 2`}
                            </span>
                            {submittedLocally ? 'Enquiry received' : step === 1 ? 'Your contact details' : 'Your project'}
                        </h3>
                        <div aria-hidden="true" className="mt-4 flex gap-2">
                            <div className="bg-gold-500 h-1 flex-1" />
                            <div className={cn('h-1 flex-1', submittedLocally || step === 2 ? 'bg-gold-500' : 'bg-brand-100')} />
                        </div>

                        {/* Mounted from the first render: a live region created with its own
                            text is never announced. Only the contents change. */}
                        <p role="status" aria-live="polite" className="sr-only">
                            {submittedLocally ? successMessage : ''}
                        </p>

                        {/* Keep the visual asterisk legend, but give screen readers a direct explanation. */}
                        {!submittedLocally && (
                            <p className="text-ink-900/70 mt-4 text-xs leading-relaxed">
                                <span aria-hidden="true">* marks required fields. All other fields are optional.</span>
                                <span className="sr-only">Required fields are marked as required.</span>
                            </p>
                        )}

                        <div className="mt-6 grid grid-cols-1 gap-5">
                            {submittedLocally ? (
                                <div
                                    ref={confirmationRef}
                                    tabIndex={-1}
                                    className="border-success/25 bg-success/5 rounded-panel scroll-mt-32 border p-5 outline-none sm:p-6"
                                >
                                    <div className="flex items-start gap-3">
                                        <CheckCircle2 aria-hidden="true" className="text-success mt-0.5 size-5 shrink-0" />
                                        <p className="text-success text-sm font-semibold [overflow-wrap:anywhere]">{successMessage}</p>
                                    </div>
                                    <h4 className="text-brand-700 tracking-eyebrow mt-5 text-xs font-bold uppercase">What happens next</h4>
                                    <ol className="text-ink-900/80 mt-2 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
                                        <li>We read the project details and the site location you sent us.</li>
                                        <li>
                                            A member of the Cleofos team replies to your email address or phone number with any questions and your
                                            quote.
                                        </li>
                                        <li>
                                            You send any claim numbers, plans, or coordinates we ask for, and we confirm the scope before the
                                            fieldwork.
                                        </li>
                                    </ol>
                                    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                                        <Cta
                                            href={buildWhatsAppUrl()}
                                            variant="outline"
                                            size="sm"
                                            className="border-whatsapp-dark text-whatsapp-dark hover:bg-whatsapp-dark/10 focus-visible:ring-whatsapp-dark/50"
                                        >
                                            <WhatsAppIcon className="size-4" /> Message on WhatsApp
                                        </Cta>
                                        <button
                                            type="button"
                                            onClick={handleSendAnother}
                                            className="text-brand-700 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-2 hover:no-underline"
                                        >
                                            Send another enquiry
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <fieldset hidden={step !== 1} disabled={step !== 1} className="min-w-0 space-y-4">
                                        <legend className="sr-only">Your contact details</legend>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div>
                                                <label htmlFor="contact-name" className={labelClass}>
                                                    Full name <span aria-hidden="true">*</span>
                                                </label>
                                                <input
                                                    id="contact-name"
                                                    {...fieldA11yProps('name')}
                                                    autoComplete="name"
                                                    maxLength={120}
                                                    required
                                                    value={data.name}
                                                    onChange={(e) => {
                                                        setData('name', e.target.value);
                                                        // Clear the error once the field is corrected; leave other (server) errors untouched.
                                                        if (e.target.value.trim()) clearErrors('name');
                                                    }}
                                                    className={inputClass}
                                                    placeholder="Your name"
                                                />
                                                {renderFieldError('name')}
                                            </div>
                                            <div>
                                                <label htmlFor="contact-email" className={labelClass}>
                                                    Email address <span aria-hidden="true">*</span>
                                                </label>
                                                <input
                                                    id="contact-email"
                                                    {...fieldA11yProps('email')}
                                                    autoComplete="email"
                                                    maxLength={160}
                                                    type="email"
                                                    inputMode="email"
                                                    required
                                                    value={data.email}
                                                    onChange={(e) => {
                                                        setData('email', e.target.value);
                                                        if (emailPattern.test(e.target.value.trim())) clearErrors('email');
                                                    }}
                                                    className={inputClass}
                                                    placeholder="you@example.com"
                                                />
                                                {renderFieldError('email')}
                                            </div>
                                        </div>

                                        <div>
                                            <label htmlFor="contact-phone" className={labelClass}>
                                                Phone <span className={optionalHintClass}>(optional)</span>
                                            </label>
                                            <input
                                                id="contact-phone"
                                                {...fieldA11yProps('phone')}
                                                autoComplete="tel"
                                                inputMode="tel"
                                                maxLength={40}
                                                type="tel"
                                                value={data.phone}
                                                onChange={(e) => setData('phone', e.target.value)}
                                                className={inputClass}
                                                placeholder="e.g. 077 000 0000"
                                            />
                                            {renderFieldError('phone')}
                                        </div>

                                        <p className="text-ink-900/75 text-xs leading-relaxed">
                                            Only used to reply to this enquiry. We do not share your details.
                                        </p>
                                    </fieldset>

                                    <fieldset hidden={step !== 2} disabled={step !== 2} className="min-w-0 space-y-4">
                                        <legend className="sr-only">Project details</legend>
                                        <p className="border-gold-500 text-ink-900/80 border-l-2 pl-3 text-sm [overflow-wrap:anywhere]">
                                            <span className="sr-only">Sending as </span>
                                            <strong>{data.name || 'Your name'}</strong>
                                            {data.phone && ` · ${data.phone}`}
                                            {data.email && <span className="text-ink-900/70 mt-1 block text-xs">{data.email}</span>}
                                        </p>
                                        <div className="min-w-0">
                                            <label htmlFor="contact-service" className={labelClass}>
                                                Service needed <span className={optionalHintClass}>(optional)</span>
                                            </label>
                                            <select
                                                id="contact-service"
                                                {...fieldA11yProps('service')}
                                                value={data.service}
                                                onChange={(e) => setData('service', e.target.value)}
                                                className={inputClass}
                                            >
                                                <option value="">Not sure, help me choose</option>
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
                                                    District or site location <span className={optionalHintClass}>(optional)</span>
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
                                                    Claims or area size <span className={optionalHintClass}>(optional)</span>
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
                                                Project details <span aria-hidden="true">*</span>
                                            </label>
                                            <textarea
                                                id="contact-message"
                                                {...fieldA11yProps('message')}
                                                maxLength={4000}
                                                required
                                                rows={4}
                                                value={data.message}
                                                onChange={(e) => {
                                                    setData('message', e.target.value);
                                                    if (e.target.value.trim()) clearErrors('message');
                                                }}
                                                className={inputClass}
                                                placeholder="Tell us about your site, the survey you need, and your timeline."
                                            />
                                            {renderFieldError('message')}
                                        </div>

                                        {/* Optional file attachment */}
                                        <div>
                                            <label htmlFor="contact-attachment" className={labelClass}>
                                                Supporting document <span className={optionalHintClass}>(optional)</span>
                                            </label>
                                            <div className="border-brand-400 bg-brand-50 flex flex-wrap items-center gap-3 rounded-xl border border-dashed px-4 py-3">
                                                <Paperclip aria-hidden="true" className="text-brand-700 size-4 shrink-0" />
                                                <input
                                                    ref={fileInputRef}
                                                    id="contact-attachment"
                                                    {...fieldA11yProps('attachment')}
                                                    aria-describedby={[
                                                        errors.attachment ? fieldErrorId('attachment') : null,
                                                        'contact-attachment-hint',
                                                    ]
                                                        .filter(Boolean)
                                                        .join(' ')}
                                                    type="file"
                                                    accept={allowedFiles.map((ext) => `.${ext}`).join(',')}
                                                    onChange={(e) => {
                                                        const file = e.target.files?.[0] ?? null;
                                                        setData('attachment', file);
                                                        const fileError = getAttachmentError(file);
                                                        if (fileError) {
                                                            setError('attachment', fileError);
                                                        } else {
                                                            clearErrors('attachment');
                                                        }
                                                    }}
                                                    className="text-ink-900/80 file:bg-brand-100 file:text-brand-700 hover:file:bg-brand-200 w-0 min-w-0 flex-1 scroll-my-28 text-xs file:mr-3 file:rounded-lg file:border-0 file:px-3 file:py-2 file:text-xs file:font-semibold"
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
                                                        className="text-ink-900/80 hover:bg-brand-100 hover:text-ink-900 focus-visible:ring-brand-600/60 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:ring-3 focus-visible:outline-none"
                                                    >
                                                        <X aria-hidden="true" className="size-5" />
                                                    </button>
                                                )}
                                            </div>
                                            <p id="contact-attachment-hint" className="text-ink-900/75 mt-1.5 text-xs">
                                                {allowedFiles.join(', ').toUpperCase()} · up to 10 MB
                                            </p>
                                            <p className="text-ink-900/70 mt-1 text-xs leading-relaxed">
                                                Sent only to Cleofos to prepare your quote. Claim plans and coordinates are not shared.
                                            </p>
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
                                                <ArrowLeft aria-hidden="true" className="size-4" /> Back
                                            </button>
                                        )}
                                        <Cta type="submit" variant="primary" disabled={processing} className="ml-auto w-full scroll-my-28 sm:w-auto">
                                            {step === 1 ? (
                                                <>
                                                    Continue to project details <ArrowRight aria-hidden="true" className="size-4" />
                                                </>
                                            ) : (
                                                <>
                                                    <Send aria-hidden="true" className="size-4" /> {processing ? 'Sending…' : 'Send quote request'}
                                                </>
                                            )}
                                        </Cta>
                                    </div>

                                    {sendFailure && (
                                        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900">
                                            <p className="leading-relaxed">
                                                {sendFailure === 'offline'
                                                    ? 'You are offline, so that was not sent. Reconnect and try again, or call '
                                                    : 'We could not send that. Try again, or call '}
                                                <a href={`tel:${site.contact.tel[0]}`} className="font-semibold underline">
                                                    {site.contact.phones[0]}
                                                </a>
                                                {' or '}
                                                <a
                                                    href={buildWhatsAppUrl()}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="font-semibold underline"
                                                >
                                                    message us on WhatsApp
                                                </a>
                                                .
                                            </p>
                                            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                                                <Cta type="submit" variant="primary" size="sm" disabled={processing}>
                                                    Try again
                                                </Cta>
                                                <span className="text-xs text-red-800">Your details are still in the form.</span>
                                            </div>
                                        </div>
                                    )}

                                    <div className="border-brand-100 border-t pt-3">
                                        {data.attachment ? (
                                            <p className="text-ink-900/75 text-center text-xs leading-relaxed">
                                                A file is attached, so send this one with the form. WhatsApp cannot carry the attachment.
                                            </p>
                                        ) : (
                                            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
                                                <Cta
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={handleWhatsAppEnquiry}
                                                    className="border-whatsapp-dark text-whatsapp-dark hover:bg-whatsapp-dark/10 focus-visible:ring-whatsapp-dark/50"
                                                >
                                                    <WhatsAppIcon className="size-4" /> Send via WhatsApp
                                                </Cta>
                                                <p
                                                    role="status"
                                                    aria-live="polite"
                                                    className={cn(
                                                        'text-ink-900/75 text-xs leading-relaxed',
                                                        whatsappOpened ? 'max-w-[16rem]' : 'sr-only',
                                                    )}
                                                >
                                                    {whatsappOpened && (
                                                        <>
                                                            WhatsApp opened in a new tab. If it did not, call{' '}
                                                            <a href={`tel:${site.contact.tel[0]}`} className="text-brand-700 font-semibold underline">
                                                                {site.contact.phones[0]}
                                                            </a>
                                                            .
                                                        </>
                                                    )}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </section>
    );
}
