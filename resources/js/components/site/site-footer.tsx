import { useAssetUrl } from '@/lib/url';
import { usePage } from '@inertiajs/react';
import { ArrowUp, Award, Mail, MapPin, Phone } from 'lucide-react';
import { site } from '../../data/site';
import Cta from './cta';
import { WhatsAppIcon, buildWhatsAppUrl } from './whatsapp-button';

export default function SiteFooter() {
    const asset = useAssetUrl();
    const { component } = usePage();
    const year = new Date().getFullYear();
    // Works from every page: in-page anchor on home, otherwise home plus anchor.
    const quoteHref = component === 'home' ? '#contact' : `${route('home')}#contact`;

    return (
        <footer className="bg-ink-900 text-brand-100/80 relative">
            {/* Top gradient accent rule */}
            <div aria-hidden="true" className="from-brand-700 via-gold-500 to-brand-700 h-1 w-full bg-gradient-to-r" />

            {/* Closing quote band: a page that ends on a copyright line asks for nothing. */}
            <div className="border-b border-white/10">
                <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-4 py-10 text-center sm:flex-row sm:justify-between sm:px-6 sm:text-left lg:px-8">
                    <p className="font-display text-h3 text-white">Ready to survey your claim?</p>
                    <Cta href={quoteHref} variant="primary" size="md">
                        Request a quote
                    </Cta>
                </div>
            </div>

            <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-12 lg:px-8">
                {/* Brand */}
                <div className="lg:col-span-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white p-1 shadow-sm">
                            <img src={asset('/images/emblem.png')} alt="Cleofos emblem" className="h-10 w-10 object-contain" />
                        </div>
                        <div className="leading-tight">
                            <p className="font-display text-lg font-bold tracking-[0.06em] text-white">CLEOFOS</p>
                            <p className="text-brand-300 text-xs font-bold tracking-[0.16em]">MINING &amp; LAND SURVEYS</p>
                        </div>
                    </div>
                    <p className="text-brand-100/70 mt-5 max-w-xs text-sm leading-relaxed">{site.intro}</p>
                    <p className="font-display text-gold-400 mt-4 text-sm italic">&ldquo;{site.tagline}&rdquo;</p>
                </div>

                {/* Quick links */}
                <div className="lg:col-span-2">
                    <h3 className="text-xs font-bold tracking-[0.2em] text-white uppercase">Navigation</h3>
                    <ul className="mt-1">
                        {site.nav.map((item) => (
                            <li key={item.href}>
                                <a href={item.href} className="hover:text-gold-400 block py-3 text-sm transition-colors">
                                    {item.label}
                                </a>
                            </li>
                        ))}
                        <li>
                            <a
                                href={asset('/docs/Cleofos_Portfolio.pdf')}
                                download
                                className="hover:text-gold-400 block py-3 text-sm transition-colors"
                            >
                                Company Portfolio (PDF)
                            </a>
                        </li>
                    </ul>
                </div>

                {/* Services */}
                <div className="lg:col-span-3">
                    <h3 className="text-xs font-bold tracking-[0.2em] text-white uppercase">Services</h3>
                    <ul className="mt-1">
                        {site.services.map((service, index) => (
                            <li key={service.title}>
                                <a href={`#service-${index + 1}`} className="hover:text-gold-400 block py-3 text-sm transition-colors">
                                    {service.title}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Contact */}
                <div className="lg:col-span-3">
                    <h3 className="text-xs font-bold tracking-[0.2em] text-white uppercase">Contact</h3>
                    <ul className="mt-4 space-y-3 text-sm">
                        <li className="flex items-start gap-2.5">
                            <MapPin className="text-gold-400 mt-0.5 h-4 w-4 shrink-0" />
                            <span>{site.contact.address}</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <Phone className="text-gold-400 mt-3.5 h-4 w-4 shrink-0" />
                            <div className="flex flex-col">
                                {site.contact.phones.map((phone, index) => (
                                    <a
                                        key={phone}
                                        href={`tel:${site.contact.tel[index]}`}
                                        className="block py-3 text-sm transition-colors hover:text-white"
                                    >
                                        {phone}
                                    </a>
                                ))}
                            </div>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <Mail className="text-gold-400 mt-0.5 h-4 w-4 shrink-0" />
                            <div className="flex flex-col">
                                <span className="text-brand-100/80 text-xs">General enquiries</span>
                                <a href={`mailto:${site.contact.email}`} className="block py-3 text-sm transition-colors hover:text-white">
                                    {site.contact.email}
                                </a>
                            </div>
                        </li>
                        <li className="flex items-center gap-2.5">
                            <Award className="text-gold-400 h-4 w-4 shrink-0" />
                            <span>AMSZ Reg. No. {site.contact.amsz}</span>
                        </li>
                        <li className="flex items-center gap-2.5">
                            <WhatsAppIcon className="text-whatsapp h-4 w-4 shrink-0" />
                            <a
                                href={buildWhatsAppUrl()}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block py-3 text-sm transition-colors hover:text-white"
                            >
                                Chat on WhatsApp
                            </a>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="border-t border-white/10">
                {/*
                    pb-5 at every width: the fixed mobile bar keeps its own spacer
                    (see whatsapp-button.tsx), so the 96px gap here was dead ink
                    under the copyright. sm:pr-24 keeps the pill clear of the
                    desktop WhatsApp bubble.
                */}
                <div className="mx-auto flex max-w-7xl flex-col flex-wrap items-center justify-between gap-4 px-4 pt-5 pb-5 text-center text-xs sm:flex-row sm:pr-24 sm:pl-6 sm:text-left lg:pr-24 lg:pl-8">
                    <p>
                        &copy; {year} {site.name}. All rights reserved.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-5">
                        <span className="text-brand-100/70 hidden font-mono text-xs sm:inline">{site.coordinates}</span>
                        <a
                            href="#home"
                            className="hover:border-gold-400/50 hover:text-gold-400 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                        >
                            Back to top <ArrowUp className="h-3 w-3" />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
