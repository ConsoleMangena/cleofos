import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import Reveal from './reveal';
import SectionHeading from './section-heading';
import { WhatsAppIcon, buildWhatsAppUrl } from './whatsapp-button';

const faqs = [
    {
        q: 'What do I need to request a mining claim survey?',
        a: 'Share your claim name or number, approximate district/location, and any existing sketch plans or coordinates. You can attach PDF, JPG, PNG, WEBP, DXF, KML, KMZ or ZIP files directly in our enquiry form, up to 10 MB.',
    },
    {
        q: 'Are your declarations signed by a registered mine surveyor?',
        a: 'Yes. Cleofos is led by Foster Tadiwanashe Mukwirimba, a Registered Mine Surveyor with the Association of Mine Surveyors of Zimbabwe (AMSZ Reg. No. ZW 3252).',
    },
    {
        q: 'Do you travel to sites outside Kadoma?',
        a: 'Yes. While our office is at 7 Warwick Street, Kadoma, we coordinate survey camps and fieldwork across mining and land development sites throughout Zimbabwe.',
    },
    {
        q: 'How can I get an update on my survey?',
        a: 'Call or message our team on WhatsApp with your name and site location so we can identify your project.',
    },
    {
        q: 'How quickly can I get a quotation?',
        a: 'Submit the enquiry form or send your brief on WhatsApp with the service type, location, and area/number of claims. We respond promptly with scope and pricing guidance.',
    },
    {
        q: 'How long does a survey take?',
        a: 'Timelines depend on the claim size, site access and whether the district office already holds records for the claim. Once we have your claim numbers we confirm a fieldwork date and a delivery date in writing before any work starts.',
    },
    {
        q: 'What will a claim survey cost?',
        a: 'Surveys are priced per claim plus travel from our Kadoma office. Send the claim numbers and district through the enquiry form and we return a written figure for the whole job, so there are no surprises after fieldwork.',
    },
];

export default function Faq() {
    // Several answers can stay open: closing one used to shift the whole list
    // up under the reader's thumb when they opened the next question.
    const [openIndexes, setOpenIndexes] = useState<Set<number>>(() => new Set([0]));

    const toggle = (index: number) => {
        setOpenIndexes((current) => {
            const next = new Set(current);
            if (next.has(index)) {
                next.delete(index);
            } else {
                next.add(index);
            }
            return next;
        });
    };

    return (
        <section id="faq" className="relative bg-white py-12 sm:py-16 lg:py-20">
            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                <Reveal>
                    <SectionHeading
                        eyebrow="Common Questions"
                        title="Frequently asked questions"
                        description="Straightforward answers on our surveying process, statutory declarations, and coverage."
                    />
                </Reveal>

                <Reveal delay={100} className="mt-10 space-y-3 sm:mt-12">
                    {faqs.map((item, idx) => {
                        const isOpen = openIndexes.has(idx);
                        const questionId = `faq-question-${idx}`;
                        const answerId = `faq-answer-${idx}`;
                        return (
                            <div
                                key={item.q}
                                className={`rounded-card overflow-hidden border transition-colors ${
                                    isOpen ? 'border-brand-200 bg-brand-50/40 shadow-sm' : 'border-brand-100 hover:border-brand-200 bg-white'
                                }`}
                            >
                                <button
                                    id={questionId}
                                    type="button"
                                    onClick={() => toggle(idx)}
                                    aria-expanded={isOpen}
                                    aria-controls={answerId}
                                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                                >
                                    <span className="text-ink-900 font-sans text-base font-semibold">{item.q}</span>
                                    <ChevronDown
                                        className={`text-brand-700 h-5 w-5 shrink-0 motion-safe:transition-transform motion-safe:duration-300 ${isOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>
                                <div
                                    id={answerId}
                                    role="region"
                                    aria-labelledby={questionId}
                                    aria-hidden={!isOpen}
                                    className={`grid motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-out ${
                                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                                    }`}
                                >
                                    <div className="overflow-hidden">
                                        <p className="text-ink-900/70 px-5 pb-5 text-sm leading-relaxed sm:px-6">{item.a}</p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </Reveal>

                <Reveal delay={150} className="mt-6 flex justify-center">
                    <a
                        href={buildWhatsAppUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-whatsapp-dark inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline"
                    >
                        <WhatsAppIcon className="size-4" />
                        Ask us on WhatsApp
                    </a>
                </Reveal>
            </div>
        </section>
    );
}
