import { useAssetUrl } from '@/lib/url';
import { ArrowRight, Award, CheckCircle2, Mail, Quote } from 'lucide-react';
import { directorPhoto } from '../../data/approved';
import { site } from '../../data/site';
import Cta from './cta';
import Reveal from './reveal';
import SectionHeading from './section-heading';
import { CornerMarks } from './survey-marks';

export default function Director() {
    const { director } = site;
    const asset = useAssetUrl();

    return (
        <section id="director" className="bg-brand-50 relative py-12 sm:py-16 lg:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <Reveal>
                    <div className="grid items-center gap-10 sm:gap-12 lg:grid-cols-12 lg:gap-16">
                        {/* Credential dossier card */}
                        <div className="lg:col-span-5">
                            <div className="border-brand-100 shadow-brand-100/70 rounded-panel relative overflow-hidden border bg-white shadow-xl">
                                <div className="bg-ink-900 relative px-6 pt-8 pb-6 text-center sm:px-8 sm:pt-10 sm:pb-8">
                                    <CornerMarks className="border-gold-500/40" />
                                    <div className="border-gold-500/40 bg-brand-700/80 relative mx-auto flex h-24 w-24 items-center justify-center rounded-full border shadow-lg ring-4 shadow-black/30 ring-white/10 sm:h-28 sm:w-28">
                                        {/* No approved photo: show the director's initials; the name is announced in the text below. */}
                                        {directorPhoto ? (
                                            // Decorative: the name is already in the paragraph directly below.
                                            <img className="size-full rounded-full object-cover" alt="" src={asset(directorPhoto)} />
                                        ) : (
                                            <span
                                                aria-hidden="true"
                                                className="font-display text-gold-400 text-4xl font-bold tracking-widest sm:text-5xl"
                                            >
                                                {director.initials}
                                            </span>
                                        )}
                                    </div>
                                    {/* Non-heading name treatment: keeps the section H2 (biography column) as the first heading in DOM order. */}
                                    <p className="font-display mt-5 text-xl font-bold text-white sm:mt-6 sm:text-2xl">{director.name}</p>
                                    <p className="text-gold-400 mt-1.5 text-xs font-bold tracking-[0.22em] uppercase">{director.role}</p>
                                </div>

                                <div className="p-7 sm:p-8">
                                    <div className="border-brand-100 mb-4 flex items-center justify-between border-b pb-3">
                                        <span className="text-ink-900/70 text-xs font-bold tracking-[0.18em] uppercase">Credentials</span>
                                        <span className="bg-brand-50 text-brand-700 ring-brand-100 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1">
                                            <Award className="text-gold-500 h-3.5 w-3.5" />
                                            AMSZ Reg. No. {site.contact.amsz}
                                        </span>
                                    </div>
                                    <ul className="space-y-3.5">
                                        {director.credentials.map((credential) => (
                                            <li key={credential} className="text-ink-900/80 flex items-start gap-3 text-sm leading-snug">
                                                <CheckCircle2 className="text-gold-500 mt-0.5 h-4 w-4 shrink-0" />
                                                <span>{credential}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="border-brand-100 mt-5 border-t pt-4">
                                        <p className="text-ink-900/70 tracking-eyebrow mb-1 text-xs font-bold uppercase">Director&apos;s email</p>
                                        <a
                                            href={`mailto:${director.email}`}
                                            className="text-brand-700 hover:text-ink-900 inline-flex min-h-11 items-center gap-2 text-sm font-medium transition-colors"
                                        >
                                            <Mail className="text-gold-500 h-4 w-4 shrink-0" />
                                            <span>{director.email}</span>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Editorial biography & quote */}
                        <div className="lg:col-span-7">
                            <SectionHeading align="left" eyebrow="Our Director" title="Led by a registered mine surveyor" />
                            <p className="text-ink-900/75 mt-10 text-base leading-relaxed sm:mt-12 sm:text-[17px]">{director.bio}</p>

                            <blockquote className="border-brand-100 bg-brand-50/60 rounded-card relative mt-9 overflow-hidden border p-7 sm:p-8">
                                <span
                                    aria-hidden="true"
                                    className="from-gold-500 to-brand-600 absolute top-0 bottom-0 left-0 w-1.5 bg-gradient-to-b"
                                />
                                <Quote className="text-gold-500/80 h-8 w-8" />
                                <p className="font-display text-ink-900 mt-3 text-xl leading-relaxed italic sm:text-2xl">
                                    &ldquo;{director.quote}&rdquo;
                                </p>
                                <footer className="text-brand-700 tracking-eyebrow mt-4 text-xs font-bold uppercase">{director.name}</footer>
                            </blockquote>

                            <div className="mt-8">
                                <Cta href="#contact">
                                    Request a quote
                                    <ArrowRight aria-hidden="true" size={16} />
                                </Cta>
                            </div>
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
