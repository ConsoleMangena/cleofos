import { useAssetUrl } from '@/lib/url';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, BadgeCheck, Cpu, FileCheck2, Users } from 'lucide-react';
import { site } from '../../data/site';
import Reveal from './reveal';
import SectionHeading from './section-heading';
import { TopoContours } from './survey-marks';

const whyIcons: Record<string, LucideIcon> = {
    badge: BadgeCheck,
    file: FileCheck2,
    cpu: Cpu,
    users: Users,
};

export default function WhyUs() {
    const asset = useAssetUrl();
    return (
        <section id="why-us" className="bg-ink-900 relative overflow-hidden py-12 sm:py-16 lg:py-20">
            <div className="bg-survey-grid-dark pointer-events-none absolute inset-0" />
            <TopoContours className="text-brand-400 opacity-70" />
            <div className="bg-brand-700/35 pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full blur-3xl" />
            <div className="bg-gold-500/10 pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full blur-3xl" />

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <Reveal>
                    <SectionHeading
                        dark
                        eyebrow="Why Choose Cleofos"
                        title="The Cleofos difference"
                        description="Technical excellence, integrity, and a personal commitment to every project."
                    />
                </Reveal>

                <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {site.whyUs.map((item, idx) => {
                        const Icon = whyIcons[item.icon] ?? BadgeCheck;
                        return (
                            <div
                                key={item.title}
                                className="group hover:border-gold-400/40 relative rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm hover:bg-white/[0.07] motion-safe:transition-all motion-safe:duration-300 motion-safe:hover:-translate-y-1"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="bg-gold-500/15 text-gold-400 ring-gold-500/30 group-hover:bg-gold-500 group-hover:text-ink-900 flex h-12 w-12 items-center justify-center rounded-xl ring-1 transition-colors">
                                        <Icon className="h-6 w-6" />
                                    </div>
                                    <span aria-hidden="true" className="font-mono text-xs font-semibold text-white/60">
                                        0{idx + 1}
                                    </span>
                                </div>
                                <h3 className="font-display mt-5 text-lg font-bold text-white">{item.title}</h3>
                                <p className="text-brand-100/75 mt-2 text-sm leading-relaxed">{item.description}</p>
                            </div>
                        );
                    })}
                </div>

                {/* 3-step survey workflow */}
                <div className="mt-12 grid overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-sm sm:mt-16 lg:grid-cols-12">
                    <div className="p-5 sm:p-8 lg:col-span-8 lg:p-10">
                        <div className="flex flex-col items-start justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
                            <div>
                                <span className="text-gold-400 text-xs font-bold tracking-[0.22em] uppercase">How We Work</span>
                                <h3 className="font-display mt-1.5 text-xl font-bold text-white sm:text-2xl">From brief to certified declaration</h3>
                            </div>
                            <a
                                href="#contact"
                                className="group bg-gold-500 text-ink-900 hover:bg-gold-400 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-colors sm:w-auto"
                            >
                                Request a quote
                                <ArrowRight className="h-4 w-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
                            </a>
                        </div>

                        <div className="mt-8 grid gap-8 md:grid-cols-3">
                            {site.process.map((item, idx) => (
                                <div key={item.step} className="relative flex gap-4">
                                    <div className="flex flex-col items-center">
                                        <span className="border-gold-400/40 bg-gold-500/10 text-gold-400 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-bold">
                                            {item.step}
                                        </span>
                                        {idx < site.process.length - 1 && <span aria-hidden="true" className="mt-2 hidden h-px w-full bg-white/10" />}
                                    </div>
                                    <div>
                                        <h4 className="font-display text-lg font-bold text-white">{item.title}</h4>
                                        <p className="text-brand-100/80 mt-1.5 text-sm leading-relaxed">{item.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="relative hidden min-h-[260px] lg:col-span-4 lg:block">
                        <picture>
                            <source
                                type="image/webp"
                                srcSet={`${asset('/images/heritage-theodolite-800.webp')} 800w, ${asset('/images/heritage-theodolite-1200.webp')} 1200w`}
                            />
                            <img
                                src={asset('/images/heritage-theodolite-1200.jpg')}
                                loading="lazy"
                                alt="Classic brass surveying theodolite on a wooden tripod"
                                className="absolute inset-0 size-full object-cover object-center opacity-90"
                            />
                        </picture>
                        <div aria-hidden="true" className="from-ink-900/70 absolute inset-0 bg-gradient-to-r via-transparent to-transparent" />
                    </div>
                </div>
            </div>
        </section>
    );
}
