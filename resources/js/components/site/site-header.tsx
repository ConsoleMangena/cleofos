import { useAssetUrl } from '@/lib/url';
import { ChevronDown, Menu, Phone, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { site } from '../../data/site';

export default function SiteHeader() {
    const asset = useAssetUrl();
    const [compact, setCompact] = useState(false);
    const [open, setOpen] = useState(false);
    const [dropdown, setDropdown] = useState(false);
    const header = useRef<HTMLElement>(null);
    const toggle = useRef<HTMLButtonElement>(null);
    const services = useRef<HTMLButtonElement>(null);
    function close() {
        setDropdown(false);
        setOpen(false);
    }
    useEffect(() => {
        const scroll = () => setCompact(window.scrollY > 48);
        const outside = (e: Event) => {
            if (!header.current?.contains(e.target as Node)) close();
        };
        scroll();
        window.addEventListener('scroll', scroll);
        document.addEventListener('pointerdown', outside);
        return () => {
            window.removeEventListener('scroll', scroll);
            document.removeEventListener('pointerdown', outside);
        };
    }, []);
    return (
        <header
            ref={header}
            onBlur={(e) => {
                if (e.relatedTarget && !header.current?.contains(e.relatedTarget)) close();
            }}
            onKeyDown={(e) => {
                if (e.key === 'Escape') {
                    if (dropdown) {
                        setDropdown(false);
                        services.current?.focus();
                    } else {
                        close();
                        toggle.current?.focus();
                    }
                }
            }}
            onClick={(e) => {
                if ((e.target as Element).closest('a')) close();
            }}
            // Height stays constant (h-[76px] below); the compact state only changes background/shadow.
            className={`border-brand-100 text-ink-900 sticky top-0 z-50 border-b motion-safe:transition-[background-color,box-shadow] motion-safe:duration-200 ${compact ? 'bg-white/95 shadow-md backdrop-blur-sm' : 'bg-white shadow-sm'}`}
        >
            <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                <a href="#home" className="flex items-center gap-2">
                    <img src={asset('/images/emblem.png')} alt="" className="size-11" />
                    <span className="font-display text-lg font-bold tracking-wider uppercase">
                        Cleofos
                        <small className="text-brand-700 block font-sans text-xs font-semibold tracking-[.14em]">Mining & Land Surveys</small>
                    </span>
                </a>
                <button
                    ref={toggle}
                    id="site-nav-toggle"
                    type="button"
                    aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
                    aria-expanded={open}
                    aria-controls="site-nav"
                    onClick={() => {
                        setOpen(!open);
                        setDropdown(false);
                    }}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg lg:hidden"
                >
                    {open ? <X /> : <Menu />}
                </button>
                <nav
                    id="site-nav"
                    aria-label="Main"
                    className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-full max-h-[75dvh] flex-col overflow-auto bg-white px-5 pb-5 text-sm font-medium shadow-lg lg:static lg:flex lg:flex-row lg:items-center lg:gap-5 lg:overflow-visible lg:p-0 lg:shadow-none xl:gap-7`}
                >
                    {site.nav.map(({ href, label }) =>
                        href === '#services' ? (
                            <div
                                key={href}
                                className="relative"
                                onBlur={(e) => {
                                    if (!e.currentTarget.contains(e.relatedTarget)) setDropdown(false);
                                }}
                            >
                                <button
                                    ref={services}
                                    id="services-disclosure-button"
                                    type="button"
                                    className="hover:text-brand-700 flex w-full cursor-pointer items-center gap-1 py-3"
                                    aria-expanded={dropdown}
                                    aria-controls="services-disclosure"
                                    onClick={() => setDropdown(!dropdown)}
                                >
                                    Services <ChevronDown size={15} />
                                </button>
                                <div
                                    id="services-disclosure"
                                    className={`bg-brand-50 rounded-xl p-2 lg:absolute lg:top-full lg:-left-4 lg:w-80 lg:bg-white lg:shadow-xl ${dropdown ? 'grid' : 'hidden'}`}
                                >
                                    <a href="#services" className="text-brand-700 p-3 font-bold">
                                        All services
                                    </a>
                                    {site.services.map((s, i) => (
                                        <a className="hover:bg-brand-100 rounded-lg p-3" key={s.title} href={`#service-${i + 1}`}>
                                            {s.title}
                                        </a>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <a key={href} href={href} className="hover:text-brand-700 py-3">
                                {label}
                            </a>
                        ),
                    )}
                    <a
                        className="border-brand-700 text-brand-700 hover:bg-brand-50 inline-flex min-h-11 items-center justify-center rounded-full border px-4 py-2.5 text-center font-semibold"
                        href="#contact"
                    >
                        Request a quote
                    </a>
                    <a
                        className="bg-ink-900 mt-2 flex min-h-11 items-center justify-center gap-2 rounded-full px-4 py-2.5 font-bold text-white lg:mt-0"
                        href={`tel:${site.contact.phones[0].replace(/\s/g, '')}`}
                    >
                        <Phone size={15} className="text-gold-400" />
                        {site.contact.phones[0]}
                    </a>
                </nav>
            </div>
        </header>
    );
}
