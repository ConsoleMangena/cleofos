import { ArrowUp, Award, Mail, MapPin, Phone } from 'lucide-react';
import { useAssetUrl } from '@/lib/url';
import { site } from '../../data/site';
import { WhatsAppIcon, buildWhatsAppUrl } from './whatsapp-button';

export default function SiteFooter() {
    const asset = useAssetUrl();
    const year = new Date().getFullYear();

    return (
        <footer className="relative bg-ink-900 text-brand-100/70">
            {/* Top gradient accent rule */}
            <div aria-hidden="true" className="h-1 w-full bg-gradient-to-r from-brand-700 via-gold-500 to-brand-700" />

            <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-12 lg:px-8">
                {/* Brand */}
                <div className="lg:col-span-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white p-1 shadow-sm">
                            <img src={asset('/images/emblem.png')} alt="Cleofos emblem" className="h-10 w-10 object-contain" />
                        </div>
                        <div className="leading-tight">
                            <p className="font-display text-lg font-bold tracking-[0.06em] text-white">CLEOFOS</p>
                            <p className="text-[10px] font-bold tracking-[0.2em] text-brand-300">MINING &amp; LAND SURVEYS</p>
                        </div>
                    </div>
                    <p className="mt-5 max-w-xs text-sm leading-relaxed text-brand-100/70">{site.intro}</p>
                    <p className="mt-4 font-display text-sm text-gold-400 italic">&ldquo;{site.tagline}&rdquo;</p>
                </div>

                {/* Quick links */}
                <div className="lg:col-span-2">
                    <h3 className="text-xs font-bold tracking-[0.2em] text-white uppercase">Navigation</h3>
                    <ul className="mt-4 space-y-2.5">
                        {site.nav.map((item) => (
                            <li key={item.href}>
                                <a href={item.href} className="text-sm transition-colors hover:text-gold-400">
                                    {item.label}
                                </a>
                            </li>
                        ))}
                        <li>
                            <a href={asset('/docs/Cleofos_Portfolio.pdf')} download className="text-sm transition-colors hover:text-gold-400">
                                Company Portfolio (PDF)
                            </a>
                        </li>
                    </ul>
                </div>

                {/* Services */}
                <div className="lg:col-span-3">
                    <h3 className="text-xs font-bold tracking-[0.2em] text-white uppercase">Services</h3>
                    <ul className="mt-4 space-y-2.5">
                        {site.services.slice(0, 5).map((service) => (
                            <li key={service.title}>
                                <a href="#services" className="text-sm transition-colors hover:text-gold-400">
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
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                            <span>{site.contact.address}</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                            <div className="flex flex-col gap-1">
                                {site.contact.phones.map((phone) => (
                                    <a key={phone} href={`tel:${phone.replace(/\s+/g, '')}`} className="transition-colors hover:text-white">
                                        {phone}
                                    </a>
                                ))}
                            </div>
                        </li>
                        <li className="flex items-start gap-2.5">
                            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                            <div className="flex flex-col gap-1">
                                <a href={`mailto:${site.contact.email}`} className="transition-colors hover:text-white">
                                    {site.contact.email}
                                </a>
                                <a href={`mailto:${site.contact.adminEmail}`} className="transition-colors hover:text-white">
                                    {site.contact.adminEmail}
                                </a>
                            </div>
                        </li>
                        <li className="flex items-center gap-2.5">
                            <Award className="h-4 w-4 shrink-0 text-gold-400" />
                            <span>AMSZ Reg. No. {site.contact.amsz}</span>
                        </li>
                        <li className="flex items-center gap-2.5">
                            <WhatsAppIcon className="h-4 w-4 shrink-0 text-[#25D366]" />
                            <a href={buildWhatsAppUrl()} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
                                Chat on WhatsApp
                            </a>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="border-t border-white/10">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 pt-5 pb-24 text-center text-xs sm:flex-row sm:px-6 sm:pb-5 sm:text-left lg:px-8">
                    <p>
                        &copy; {year} {site.name}. All rights reserved.
                    </p>
                    <div className="flex items-center gap-5">
                        <span className="font-mono text-[11px] text-brand-100/50">{site.coordinates}</span>
                        <a
                            href="#home"
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:border-gold-400/50 hover:text-gold-400"
                        >
                            Back to top <ArrowUp className="h-3 w-3" />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
