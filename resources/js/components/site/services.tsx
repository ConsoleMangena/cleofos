import { ArrowUpRight, Globe, Layers, Map, Mountain, Ruler, Satellite, Tent } from 'lucide-react';
import { site } from '../../data/site';
import Reveal from './reveal';

const icons = [Mountain, Map, Ruler, Layers, Globe, Satellite, Tent];
const details = [
    'We check claim beacons and prepare the registered mine surveyor’s declaration. Include the claim identifiers and any existing plans.',
    'For a boundary enquiry, share the parcel description, district and any available title diagram.',
    'Specify the structure, design drawings and whether you need setting out or an as-built check.',
    'Contour maps and terrain models support site planning. Tell us the area of interest and required map scale.',
    'Describe the land records, spatial layers and output formats your team needs.',
    'Control points provide a common reference for measurements. Include any existing benchmarks or coordinate system requirements.',
    'Share your fieldwork dates, access constraints and team requirements to plan site logistics.',
];
export default function Services({ onSelectService }: { onSelectService: (name: string) => void }) {
    return (
        <section id="services" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <Reveal>
                <h2 className="font-display text-ink-900 mb-8 text-2xl leading-tight font-bold tracking-tight sm:text-3xl lg:text-[2.2rem]">
                    Surveying services
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {site.services.map(({ title, description }, i) => {
                        const Icon = icons[i];
                        return (
                            <article
                                id={`service-${i + 1}`}
                                key={title}
                                className="border-brand-100 hover:border-brand-300 target:border-brand-600 flex min-h-64 flex-col rounded-2xl border p-6 transition hover:shadow-lg motion-safe:hover:-translate-y-1"
                            >
                                <Icon className="text-brand-700" size={28} />
                                <h3 className="font-display text-ink-900 mt-4 text-xl font-bold">{title}</h3>
                                <p className="text-ink-900/75 mt-2 mb-5 text-sm leading-relaxed">{description}</p>
                                <div className="text-brand-700 mt-auto text-sm font-semibold">
                                    <details>
                                        <summary className="min-h-11 w-fit cursor-pointer py-3">View details</summary>
                                        <p className="text-ink-900/80 pt-2 leading-relaxed font-normal">{details[i]}</p>
                                    </details>
                                    <a
                                        href="#contact"
                                        onClick={() => onSelectService(title)}
                                        aria-label={`Request a quote for ${title}`}
                                        className="mt-1 inline-flex min-h-11 items-center gap-1 py-2 hover:underline"
                                    >
                                        Request a quote <ArrowUpRight size={16} />
                                    </a>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </Reveal>
        </section>
    );
}
