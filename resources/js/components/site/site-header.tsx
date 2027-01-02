import { useAssetUrl } from '@/lib/url';
import { ChevronDown, Menu, Phone, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { site } from '../../data/site';
import Cta from './cta';

/** A display:none element has no client rects, so calling focus() on it is silently dropped. */
function isVisible(element: HTMLElement | null): boolean {
    return element !== null && element.getClientRects().length > 0;
}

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
        const scroll = () => {
            setCompact(window.scrollY > 48);
            // The Services dropdown hangs off a button that scrolls away with the page.
            setDropdown(false);
        };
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
    // The open sheet covers the page, so the page behind it must not scroll.
    useEffect(() => {
        if (!open) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        // Widening the window past the lg breakpoint reveals the desktop nav and hides
        // the sheet, so the panel must close too: otherwise the page stays scroll-locked
        // with no visible control to release it.
        const desktop = window.matchMedia('(min-width: 1024px)');
        const onChange = () => {
            if (desktop.matches) setOpen(false);
        };
        onChange();
        desktop.addEventListener('change', onChange);
        return () => {
            document.body.style.overflow = previous;
            desktop.removeEventListener('change', onChange);
        };
    }, [open]);
    // Escape is caught on the document: on iOS a tapped button does not take focus, so a
    // keydown handler bound to the header would never run while the sheet is open.
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            if (dropdown) {
                setDropdown(false);
                services.current?.focus();
                return;
            }
            if (open) {
                setDropdown(false);
                setOpen(false);
                // Only now: the toggle is lg:hidden, and focusing it on desktop drops focus.
                toggle.current?.focus();
            }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [dropdown, open]);
    return (
        <header
            ref={header}
            onBlur={(e) => {
                if (e.relatedTarget && !header.current?.contains(e.relatedTarget)) close();
            }}
            onClick={(event) => {
                if (!(event.target as Element).closest('a')) return;
                const wasOpen = open || dropdown;
                close();
                if (!wasOpen) return;
                // The link that was just activated sits inside a panel that is now hidden,
                // so without this focus falls to <body> and keyboard users restart from
                // the top of the page. Pick a control that is actually rendered.
                window.requestAnimationFrame(() => {
                    if (isVisible(toggle.current)) toggle.current?.focus();
                    else if (isVisible(services.current)) services.current?.focus();
                });
            }}
            // Height stays constant (h-[76px] below); the compact state only changes background/shadow.
            className={`border-brand-100 text-ink-900 sticky top-0 z-50 border-b motion-safe:transition-[background-color,box-shadow] motion-safe:duration-200 ${compact ? 'bg-white/95 shadow-md backdrop-blur-sm' : 'bg-white shadow-sm'}`}
        >
            {open && <div aria-hidden="true" onClick={close} className="bg-ink-900/60 fixed inset-x-0 top-[76px] bottom-0 z-40 lg:hidden" />}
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
                    className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-full z-50 max-h-[75dvh] flex-col overflow-auto bg-white px-5 text-sm font-medium shadow-lg lg:static lg:flex lg:flex-row lg:items-center lg:gap-5 lg:overflow-visible lg:p-0 lg:shadow-none xl:gap-7`}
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
                                    Services
                                    <ChevronDown size={15} className={`motion-safe:transition-transform ${dropdown ? 'rotate-180' : ''}`} />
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
                    <div className="border-brand-100 sticky bottom-0 -mx-5 mt-2 flex flex-col gap-2 border-t bg-white px-5 pt-3 pb-5 lg:static lg:mx-0 lg:mt-0 lg:flex-row lg:items-center lg:gap-5 lg:border-0 lg:bg-transparent lg:p-0 xl:gap-7">
                        <Cta href="#contact" size="sm">
                            Request a quote
                        </Cta>
                        <Cta href={`tel:${site.contact.tel[0]}`} variant="outline" size="sm">
                            <Phone size={15} aria-hidden="true" />
                            {site.contact.phones[0]}
                        </Cta>
                    </div>
                </nav>
            </div>
        </header>
    );
}
