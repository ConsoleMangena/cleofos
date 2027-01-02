import { site } from '../../data/site';
import Reveal from './reveal';
import SectionHeading from './section-heading';

/**
 * The survey workflow, lifted out of the Why Us marketing block so the steps
 * read as their own answer to "what happens after I enquire?". Copy comes from
 * site.process unchanged.
 */
export default function Process() {
    return (
        <section id="process" className="bg-brand-50 py-12 sm:py-16 lg:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <Reveal>
                    <SectionHeading
                        eyebrow="How we work"
                        title="From brief to certified declaration"
                        description="Three steps from your first consultation to the documents you file."
                    />
                </Reveal>

                <Reveal delay={100}>
                    <ol className="mt-10 grid gap-6 sm:mt-12 md:grid-cols-3">
                        {site.process.map((item) => (
                            <li key={item.step} className="border-brand-100 rounded-panel flex flex-col border bg-white p-6 shadow-xs sm:p-7">
                                <span
                                    aria-hidden="true"
                                    className="bg-gold-400 text-ink-900 grid size-11 shrink-0 place-items-center rounded-full font-mono text-sm font-bold"
                                >
                                    {item.step}
                                </span>
                                <h3 className="font-display text-ink-900 text-h3 mt-5 font-bold">{item.title}</h3>
                                <p className="text-ink-900/75 mt-2 text-sm leading-relaxed">{item.description}</p>
                            </li>
                        ))}
                    </ol>
                </Reveal>
            </div>
        </section>
    );
}
