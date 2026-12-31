import { useAssetUrl } from '@/lib/url';
import { ArrowRight, Award, Crosshair, MapPin, Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { site } from '../../data/site';
import { TopoContours } from './survey-marks';

const photos = [
    { file: 'field-surveying', label: 'Surveyor using a total station' },
    { file: 'field-mapping', label: 'Aerial view of an open-pit mine' },
    { file: 'mine-operations', label: 'Open-pit mining operations and heavy haul equipment' },
];

const slideIds = photos.map((_, index) => `hero-slide-${index}`);

export default function Hero() {
    const asset = useAssetUrl();
    const [slide, setSlide] = useState(0);
    // Autoplay is opt-in: it starts off and only runs from the explicit Play control.
    const [playing, setPlaying] = useState(false);
    // Initialize consistently for SSR, then sync the media query after hydration.
    const [reducedMotion, setReducedMotion] = useState(false);

    useEffect(() => {
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const sync = () => {
            setReducedMotion(motion.matches);
            if (motion.matches) setPlaying(false);
        };
        sync();
        motion.addEventListener('change', sync);
        return () => motion.removeEventListener('change', sync);
    }, []);

    useEffect(() => {
        if (!playing || reducedMotion) return;
        const timer = window.setInterval(() => setSlide((index) => (index + 1) % photos.length), 8500);
        return () => window.clearInterval(timer);
    }, [playing, reducedMotion]);

    // The rotation control is exempt so Play can start while it is focused/hovered.
    // Focus or hover anywhere else in the hero stops autoplay and leaves the control
    // in a truthful Play state; the visitor can explicitly restart it.
    const isRotationControl = (target: EventTarget | null) => target instanceof Element && Boolean(target.closest('[data-carousel-rotation]'));

    return (
        <section
            id="home"
            className="bg-ink-900 text-white"
            onMouseOver={(event) => {
                if (!isRotationControl(event.target)) setPlaying(false);
            }}
            onFocus={(event) => {
                if (!isRotationControl(event.target)) setPlaying(false);
            }}
        >
            <div className="relative isolate overflow-hidden">
                {photos.map(({ file, label }, index) => (
                    <picture
                        key={file}
                        id={slideIds[index]}
                        role="group"
                        aria-roledescription="slide"
                        aria-label={`${index + 1} of ${photos.length}`}
                        aria-hidden={index !== slide}
                        className={`absolute inset-x-0 top-0 -z-20 h-[65%] motion-safe:transition-opacity motion-safe:duration-1000 md:left-[13%] md:h-full ${
                            slide === index ? 'opacity-100' : 'opacity-0'
                        }`}
                    >
                        <source type="image/webp" srcSet={`${asset(`/images/${file}-800.webp`)} 800w, ${asset(`/images/${file}-1600.webp`)} 1600w`} />
                        <img
                            src={asset(`/images/${file}-1600.jpg`)}
                            fetchPriority={index === 0 ? 'high' : 'low'}
                            alt={label}
                            className="size-full object-cover object-[52%_top] md:object-[39%_10%]"
                        />
                    </picture>
                ))}
                <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_8%,rgba(25,20,48,.8)_36%,var(--color-ink-900)_64%)] md:bg-[linear-gradient(90deg,var(--color-ink-900)_13%,rgba(25,20,48,.87)_32%,rgba(25,20,48,.58)_49%,transparent_68%),linear-gradient(0deg,rgba(25,20,48,.72),transparent_42%)]" />
                <TopoContours className="text-brand-200 -z-10 [mask-image:linear-gradient(to_right,black,transparent_65%)]" />
                <div className="relative mx-auto max-w-7xl px-4 pt-52 pb-8 sm:px-6 sm:pt-64 md:py-20 lg:px-8 lg:py-24 xl:py-28">
                    <div className="text-gold-400 flex items-center gap-3 text-xs font-bold tracking-[.2em] uppercase">
                        <Crosshair className="size-4" /> {site.industry}
                    </div>
                    <h1 className="font-display mt-5 text-[clamp(2.1rem,6.5vw,3.35rem)] leading-[1.08] font-bold tracking-tight md:text-[clamp(2.4rem,4.6vw,4.15rem)]">
                        Precision You
                        <br />
                        Can <span className="text-gold-400">Build On</span>
                    </h1>
                    <p className="mt-5 max-w-lg text-sm leading-relaxed text-white/90 sm:text-base md:max-w-[min(47vw,32rem)]">{site.intro}</p>
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                        <a
                            href="#contact"
                            className="group bg-gold-400 text-ink-900 inline-flex items-center justify-center gap-3 rounded-full px-6 py-3.5 text-sm font-bold transition-colors hover:bg-white"
                        >
                            Request a quote <ArrowRight className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                        </a>
                        <a
                            href="#services"
                            className="bg-ink-900/20 inline-flex items-center justify-center rounded-full border border-white/55 px-6 py-3.5 text-sm font-semibold transition-colors hover:border-white hover:bg-white/15"
                        >
                            Explore Our Services
                        </a>
                    </div>
                    <div className="mt-8 flex flex-col gap-x-5 gap-y-2 text-xs text-white/90 lg:flex-row lg:flex-wrap">
                        <span className="inline-flex items-center gap-2">
                            <Award className="text-gold-400 size-4 shrink-0" /> AMSZ Registered Mine Surveyor · No. {site.contact.amsz}
                        </span>
                        <span className="inline-flex items-center gap-2">
                            <MapPin className="text-gold-400 size-4 shrink-0" /> {site.contact.address}
                        </span>
                    </div>
                    <div
                        role="group"
                        aria-label="Field photographs"
                        className="bg-ink-900/60 absolute top-3 left-4 flex items-center rounded-full px-2 md:top-auto md:right-6 md:bottom-6 md:left-auto lg:right-8"
                    >
                        {photos.map(({ label }, index) => (
                            <button
                                key={label}
                                type="button"
                                aria-label={`Show ${label.toLowerCase()}`}
                                aria-controls={slideIds[index]}
                                aria-pressed={slide === index}
                                onClick={() => {
                                    setPlaying(false);
                                    setSlide(index);
                                }}
                                className="group grid size-11 cursor-pointer place-items-center"
                            >
                                <span className={`h-0.5 w-8 ${slide === index ? 'bg-gold-400' : 'bg-white/50 group-hover:bg-white'}`} />
                            </button>
                        ))}
                        <button
                            type="button"
                            aria-label={
                                reducedMotion
                                    ? 'Slideshow autoplay is unavailable because your device prefers reduced motion'
                                    : playing
                                      ? 'Pause slideshow'
                                      : 'Play slideshow'
                            }
                            aria-controls={slideIds.join(' ')}
                            aria-disabled={reducedMotion}
                            data-carousel-rotation
                            onClick={() => {
                                if (!reducedMotion) setPlaying((current) => !current);
                            }}
                            className={`grid size-11 place-items-center ${
                                reducedMotion ? 'cursor-not-allowed opacity-40' : 'hover:text-gold-400 cursor-pointer'
                            }`}
                        >
                            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
                        </button>
                    </div>
                </div>
            </div>
            <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-y-6 border-t border-white/15 px-4 py-7 sm:px-6 md:grid-cols-4 lg:px-8">
                {site.highlights.map(({ value, label }) => (
                    <div
                        key={label}
                        className="flex flex-col-reverse gap-1 border-white/15 even:border-l even:pl-4 md:not-first:border-l md:not-first:pl-6 lg:not-first:pl-10"
                    >
                        <dt className="text-brand-100/85 text-xs sm:text-sm">{label}</dt>
                        <dd className="font-display text-2xl font-bold sm:text-3xl">{value}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}
