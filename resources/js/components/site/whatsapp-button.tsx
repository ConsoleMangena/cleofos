import { usePage } from '@inertiajs/react';
import { ArrowRight, Phone } from 'lucide-react';
import { site } from '../../data/site';
import { ctaClasses } from './cta';

export function buildWhatsAppUrl(message?: string) {
    const text = encodeURIComponent(message ?? site.contact.whatsappMessage);
    return `https://wa.me/${site.contact.whatsappNumber}?text=${text}`;
}

export function WhatsAppIcon({ className = 'h-5 w-5' }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
            <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .11 5.36.11 11.95c0 2.1.55 4.16 1.6 5.97L0 24l6.24-1.64a11.9 11.9 0 0 0 5.82 1.49h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.19-1.24-6.19-3.5-8.42ZM12.07 21.84h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.7.97.99-3.61-.24-.37a9.88 9.88 0 0 1-1.52-5.29c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.45-4.44 9.89-9.92 9.89Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.21 5.08 4.5.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
        </svg>
    );
}

export default function WhatsAppButton() {
    const { component } = usePage();
    const quoteHref = component === 'home' ? '#contact' : `${route('home')}#contact`;

    return (
        <>
            {/* Reserves the bar's height so the fixed bar never sits over the footer. */}
            <div aria-hidden="true" className="bg-ink-900 h-[calc(4rem+env(safe-area-inset-bottom))] md:hidden" />
            <nav
                aria-label="Quick contact"
                className="bg-ink-900 fixed inset-x-0 bottom-0 z-40 px-3 pb-[env(safe-area-inset-bottom)] text-white shadow-[0_-3px_16px_#0002] md:hidden"
            >
                <div className="mx-auto grid h-16 max-w-md grid-cols-[0.8fr_1fr_1.35fr] items-center gap-1 text-xs font-semibold">
                    <a
                        href={`tel:${site.contact.tel[0]}`}
                        className="hover:text-gold-400 active:text-gold-400 flex h-12 flex-col items-center justify-center gap-1 motion-safe:transition-transform motion-safe:active:scale-[.97]"
                    >
                        <Phone aria-hidden="true" className="size-5" /> Call
                    </a>
                    <a
                        href={buildWhatsAppUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-gold-400 active:text-gold-400 flex h-12 flex-col items-center justify-center gap-1 motion-safe:transition-transform motion-safe:active:scale-[.97]"
                    >
                        <WhatsAppIcon className="text-whatsapp size-5" /> WhatsApp
                    </a>
                    {/* Same primary action as the hero pill, only squarer to fit the bar. */}
                    <a
                        href={quoteHref}
                        className={ctaClasses('primary', 'sm', 'active:bg-gold-500 rounded-lg px-3 whitespace-nowrap motion-safe:active:scale-[.97]')}
                    >
                        Request a quote <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                    </a>
                </div>
            </nav>
            {/*
                One green for one action, shared with the bar and footer.
                The footer's bottom row reserves sm:pr-24 so this bubble never
                covers the Back to top pill.
            */}
            <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Cleofos on WhatsApp"
                title="Chat on WhatsApp"
                className="bg-whatsapp text-ink-900 hover:bg-whatsapp/90 focus-visible:ring-whatsapp/50 fixed right-6 bottom-6 z-40 hidden h-14 w-14 items-center justify-center rounded-full shadow-lg ring-2 shadow-black/25 ring-white/80 focus-visible:ring-4 motion-safe:transition-transform motion-safe:hover:scale-105 md:inline-flex"
                style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
            >
                <span className="relative flex h-7 w-7 items-center justify-center">
                    <WhatsAppIcon className="relative h-7 w-7" />
                </span>
            </a>
        </>
    );
}
