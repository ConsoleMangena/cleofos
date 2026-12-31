import { useAssetUrl } from '@/lib/url';
import { ArrowRight, BadgeCheck, Cpu, FileCheck2, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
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
        <section id="why-us" className="relative overflow-hidden bg-ink-900 py-12 sm:py-16 lg:py-20">
            <div className="bg-survey-grid-dark pointer-events-none absolute inset-0" />
            <TopoContours className="text-brand-400 opacity-70" />
            <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-brand-700/35 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-gold-500/10 blur-3xl" />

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
                                className="group relative rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-gold-400/40 hover:bg-white/[0.07]"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400 ring-1 ring-gold-500/30 transition-colors group-hover:bg-gold-500 group-hover:text-ink-900">
                                        <Icon className="h-6 w-6" />
                                    </div>
                                    <span aria-hidden="true" className="font-mono text-xs font-semibold text-white/60">0{idx + 1}</span>
                                </div>
                                <h3 className="mt-5 font-display text-lg font-bold text-white">{item.title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-brand-100/75">{item.description}</p>
                            </div>
                        );
                    })}
                </div>

                {/* 3-step survey workflow */}
                <div className="mt-12 grid overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-sm sm:mt-16 lg:grid-cols-12">
                    <div className="p-5 sm:p-8 lg:col-span-8 lg:p-10">
                        <div className="flex flex-col items-start justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
                            <div>
                                <span className="text-xs font-bold tracking-[0.22em] text-gold-400 uppercase">How We Work</span>
                                <h3 className="mt-1.5 font-display text-xl font-bold text-white sm:text-2xl">From brief to certified declaration</h3>
                            </div>
                            <a
                                href="#contact"
                                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold-500 px-6 py-3 text-sm font-semibold text-ink-900 transition-colors hover:bg-gold-400 sm:w-auto"
                            >
                                Request a Quote
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                            </a>
                        </div>

                        <div className="mt-8 grid gap-8 md:grid-cols-3">
                            {site.process.map((item, idx) => (
                                <div key={item.step} className="relative flex gap-4">
                                    <div className="flex flex-col items-center">
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-400/40 bg-gold-500/10 font-mono text-xs font-bold text-gold-400">
                                            {item.step}
                                        </span>
                                        {idx < site.process.length - 1 && (
                                            <span aria-hidden="true" className="mt-2 hidden h-px w-full bg-white/10" />
                                        )}
                                    </div>
                                    <div>
                                        <h4 className="font-display text-lg font-bold text-white">{item.title}</h4>
                                        <p className="mt-1.5 text-sm leading-relaxed text-brand-100/80">{item.description}</p>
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
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-r from-ink-900/70 via-transparent to-transparent"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
