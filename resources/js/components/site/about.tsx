import { useAssetUrl } from '@/lib/url';
import type { LucideIcon } from 'lucide-react';
import { BookOpen, Crosshair, Eye, Handshake, MapPin, ShieldCheck, Target } from 'lucide-react';
import { site } from '../../data/site';
import Reveal from './reveal';
import SectionHeading from './section-heading';

const valueIcons: Record<string, LucideIcon> = {
    crosshair: Crosshair,
    shield: ShieldCheck,
    handshake: Handshake,
    book: BookOpen,
};

export default function About() {
    const asset = useAssetUrl();
    return (
        <section id="about" className="relative bg-white py-12 sm:py-16 lg:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <Reveal>
                    <SectionHeading eyebrow="About Us" title="A survey practice built on precision" description={site.intro} />
                </Reveal>

                <div className="mt-10 grid items-stretch gap-6 sm:mt-14 sm:gap-8 lg:grid-cols-12">
                    {/* Story / Overview */}
                    <div className="border-brand-100 bg-brand-50/40 flex flex-col justify-between rounded-3xl border p-5 sm:p-7 lg:col-span-5 lg:p-9">
                        <div className="space-y-5">
                            {site.about.map((paragraph) => (
                                <p key={paragraph.slice(0, 32)} className="text-ink-900/75 text-base leading-relaxed">
                                    {paragraph}
                                </p>
                            ))}
                        </div>

                        <div className="border-brand-200/70 mt-6 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
                            <div className="flex items-center gap-3">
                                <div className="text-brand-700 ring-brand-100 flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-xs ring-1">
                                    <MapPin className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-brand-700 text-xs font-bold tracking-[0.16em] uppercase">Head Office</p>
                                    <p className="text-ink-900 text-sm font-medium">{site.contact.address}</p>
                                </div>
                            </div>
                            <span className="text-ink-900/70 ring-brand-100 rounded-full bg-white px-3.5 py-1.5 font-mono text-xs font-semibold tracking-wide ring-1">
                                {site.coordinates}
                            </span>
                        </div>
                    </div>

                    {/* Editorial fieldwork photograph */}
                    <figure className="border-brand-100 bg-ink-900 relative min-h-[280px] overflow-hidden rounded-3xl border shadow-xs lg:col-span-3">
                        <picture>
                            <source
                                type="image/webp"
                                srcSet={`${asset('/images/field-crew-800.webp')} 800w, ${asset('/images/field-crew-1200.webp')} 1200w`}
                            />
                            <img
                                src={asset('/images/field-crew-1200.jpg')}
                                loading="lazy"
                                alt="Survey crew taking field measurements at sunrise with a total station"
                                className="size-full object-cover object-center"
                            />
                        </picture>
                        <figcaption className="from-ink-900/90 via-ink-900/50 absolute inset-x-0 bottom-0 bg-gradient-to-t to-transparent px-4 pt-10 pb-4 text-xs font-medium text-white/90">
                            Early-morning fieldwork &amp; control verification
                        </figcaption>
                    </figure>

                    {/* Mission & Vision stacked */}
                    <div className="grid gap-6 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
                        <div className="group border-brand-100 hover:border-brand-200 hover:shadow-brand-100/80 relative overflow-hidden rounded-3xl border bg-white p-6 shadow-xs hover:shadow-lg motion-safe:transition-all">
                            <div aria-hidden="true" className="from-brand-600 to-brand-400 absolute top-0 right-0 left-0 h-1 bg-gradient-to-r" />
                            <div className="flex items-start justify-between gap-4">
                                <div className="bg-brand-100 text-brand-700 group-hover:bg-brand-600 flex h-11 w-11 items-center justify-center rounded-2xl transition-colors group-hover:text-white">
                                    <Target className="h-6 w-6" />
                                </div>
                                <span
                                    aria-hidden="true"
                                    className="font-display text-brand-600 group-hover:text-brand-700 text-3xl font-bold transition-colors"
                                >
                                    01
                                </span>
                            </div>
                            <h3 className="font-display text-ink-900 mt-4 text-2xl font-bold">Our Mission</h3>
                            <p className="text-ink-900/70 mt-2.5 text-sm leading-relaxed">{site.mission}</p>
                        </div>

                        <div className="group border-brand-100 hover:border-brand-200 hover:shadow-brand-100/80 relative overflow-hidden rounded-3xl border bg-white p-6 shadow-xs hover:shadow-lg motion-safe:transition-all">
                            <div aria-hidden="true" className="from-gold-500 to-brand-600 absolute top-0 right-0 left-0 h-1 bg-gradient-to-r" />
                            <div className="flex items-start justify-between gap-4">
                                <div className="bg-gold-400/20 text-ink-900 group-hover:bg-ink-900 group-hover:text-gold-400 flex h-11 w-11 items-center justify-center rounded-2xl transition-colors">
                                    <Eye className="h-6 w-6" />
                                </div>
                                <span
                                    aria-hidden="true"
                                    className="font-display text-brand-600 group-hover:text-brand-700 text-3xl font-bold transition-colors"
                                >
                                    02
                                </span>
                            </div>
                            <h3 className="font-display text-ink-900 mt-4 text-2xl font-bold">Our Vision</h3>
                            <p className="text-ink-900/70 mt-2.5 text-sm leading-relaxed">{site.vision}</p>
                        </div>
                    </div>
                </div>

                {/* Core Values */}
                <div className="mt-14">
                    <div className="flex flex-col items-center gap-3 text-center">
                        <span className="text-brand-700 text-xs font-bold tracking-[0.24em] uppercase">Principles</span>
                        <h3 className="font-display text-ink-900 text-2xl font-bold sm:text-3xl">Our Core Values</h3>
                    </div>

                    <div className="border-brand-100 bg-brand-100 mt-8 grid gap-px overflow-hidden rounded-2xl border sm:grid-cols-2 lg:grid-cols-4">
                        {site.values.map((value) => {
                            const Icon = valueIcons[value.icon] ?? Crosshair;
                            return (
                                <div key={value.title} className="group hover:bg-brand-50/70 flex items-start gap-3.5 bg-white p-5 transition-colors">
                                    <div className="bg-brand-50 text-brand-700 ring-brand-100 group-hover:bg-brand-600 group-hover:ring-brand-600 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 transition-colors group-hover:text-white">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-display text-ink-900 text-base font-bold">{value.title}</h4>
                                        <p className="text-ink-900/75 mt-1 text-sm leading-relaxed">{value.description}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
