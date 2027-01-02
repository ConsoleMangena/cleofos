import { useAssetUrl } from '@/lib/url';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, BookOpen, Crosshair, Eye, Handshake, MapPin, ShieldCheck, Target } from 'lucide-react';
import { site } from '../../data/site';
import IconTile from './icon-tile';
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
                    {/* No description: site.intro also opens the hero and the footer, and the story card below carries the practice's own words. */}
                    <SectionHeading eyebrow="About Us" title="A survey practice built on precision" />
                </Reveal>

                <div className="mt-10 grid items-stretch gap-6 sm:mt-12 sm:gap-8 lg:grid-cols-12">
                    {/* Story / Overview */}
                    <div className="border-brand-100 bg-brand-50/40 rounded-panel flex flex-col justify-between border p-5 sm:p-7 lg:col-span-5 lg:p-9">
                        <div className="space-y-5">
                            {site.about.map((paragraph) => (
                                <p key={paragraph.slice(0, 32)} className="text-ink-900/75 text-base leading-relaxed">
                                    {paragraph}
                                </p>
                            ))}
                        </div>

                        <div className="border-brand-200/70 mt-6 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
                            <div className="flex items-center gap-3">
                                <IconTile icon={MapPin} />
                                <div>
                                    <p className="text-brand-700 tracking-eyebrow text-xs font-bold uppercase">Head Office</p>
                                    <p className="text-ink-900 text-sm font-medium">{site.contact.address}</p>
                                </div>
                            </div>
                            <span className="text-ink-900/70 ring-brand-100 rounded-full bg-white px-3.5 py-1.5 font-mono text-xs font-semibold tracking-wide ring-1">
                                {site.coordinates}
                            </span>
                        </div>
                    </div>

                    {/* Editorial fieldwork photograph */}
                    <figure className="border-brand-100 bg-ink-900 rounded-panel relative aspect-[3/2] min-h-[280px] overflow-hidden border shadow-xs lg:col-span-3">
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
                        <div className="group border-brand-100 hover:border-brand-200 hover:shadow-brand-100/80 rounded-panel relative overflow-hidden border bg-white p-6 shadow-xs hover:shadow-lg motion-safe:transition-all">
                            <div aria-hidden="true" className="from-brand-600 to-brand-400 absolute top-0 right-0 left-0 h-1 bg-gradient-to-r" />
                            <div className="flex items-start justify-between gap-4">
                                <IconTile icon={Target} />
                                <span
                                    aria-hidden="true"
                                    className="font-display text-brand-600 group-hover:text-brand-700 text-3xl font-bold transition-colors"
                                >
                                    01
                                </span>
                            </div>
                            <h3 className="font-display text-ink-900 text-h3 mt-4 font-bold">Our Mission</h3>
                            <p className="text-ink-900/70 mt-2.5 text-sm leading-relaxed">{site.mission}</p>
                        </div>

                        <div className="group border-brand-100 hover:border-brand-200 hover:shadow-brand-100/80 rounded-panel relative overflow-hidden border bg-white p-6 shadow-xs hover:shadow-lg motion-safe:transition-all">
                            <div aria-hidden="true" className="from-gold-500 to-brand-600 absolute top-0 right-0 left-0 h-1 bg-gradient-to-r" />
                            <div className="flex items-start justify-between gap-4">
                                <IconTile icon={Eye} />
                                <span
                                    aria-hidden="true"
                                    className="font-display text-brand-600 group-hover:text-brand-700 text-3xl font-bold transition-colors"
                                >
                                    02
                                </span>
                            </div>
                            <h3 className="font-display text-ink-900 text-h3 mt-4 font-bold">Our Vision</h3>
                            <p className="text-ink-900/70 mt-2.5 text-sm leading-relaxed">{site.vision}</p>
                        </div>
                    </div>
                </div>

                {/* Core Values */}
                <div className="mt-14">
                    <div className="flex flex-col items-center gap-3 text-center">
                        <span className="text-brand-700 tracking-eyebrow text-xs font-bold uppercase">Principles</span>
                        <h3 className="font-display text-ink-900 text-h3 font-bold">Our Core Values</h3>
                    </div>

                    <div className="border-brand-100 bg-brand-100 rounded-card mt-10 grid gap-px overflow-hidden border sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
                        {site.values.map((value) => {
                            const Icon = valueIcons[value.icon] ?? Crosshair;
                            return (
                                <div key={value.title} className="group hover:bg-brand-50/70 flex items-start gap-3.5 bg-white p-5 transition-colors">
                                    <IconTile icon={Icon} />
                                    <div>
                                        <h4 className="font-display text-ink-900 text-base font-bold">{value.title}</h4>
                                        <p className="text-ink-900/75 mt-1 text-sm leading-relaxed">{value.description}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-8">
                        <a
                            href="#projects"
                            className="text-brand-700 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold hover:underline"
                        >
                            See what we deliver
                            <ArrowRight aria-hidden="true" size={16} />
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}
