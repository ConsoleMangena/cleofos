import type { LucideIcon } from 'lucide-react';
import { BadgeCheck, Cpu, FileCheck2, Users } from 'lucide-react';
import { site } from '../../data/site';
import IconTile from './icon-tile';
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

                <div className="mt-10 grid gap-6 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
                    {site.whyUs.map((item, idx) => {
                        const Icon = whyIcons[item.icon] ?? BadgeCheck;
                        return (
                            <div
                                key={item.title}
                                className="group hover:border-gold-400/40 rounded-card relative border border-white/15 bg-white/[0.04] p-6 backdrop-blur-sm hover:bg-white/[0.07] motion-safe:transition-all motion-safe:duration-300 motion-safe:hover:-translate-y-1"
                            >
                                <div className="flex items-start justify-between">
                                    <IconTile icon={Icon} tone="dark" />
                                    <span aria-hidden="true" className="font-mono text-xs font-semibold text-white/60">
                                        0{idx + 1}
                                    </span>
                                </div>
                                <h3 className="font-display mt-5 text-lg font-bold text-white">{item.title}</h3>
                                <p className="text-brand-100/75 mt-2 text-[15px] leading-relaxed sm:text-base">{item.description}</p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
