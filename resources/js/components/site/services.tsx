import { cn } from '@/lib/utils';
import { ArrowUpRight, ChevronDown, Globe, Layers, Map, Mountain, Ruler, Satellite, Tent, type LucideIcon } from 'lucide-react';
import { site } from '../../data/site';
import Cta from './cta';
import IconTile from './icon-tile';
import Reveal from './reveal';
import SectionHeading from './section-heading';

const icons: LucideIcon[] = [Mountain, Map, Ruler, Layers, Globe, Satellite, Tent];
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
    const services = site.services;
    // Three cards per row at lg. When the count leaves exactly one card on the
    // final row, that card spans two columns instead of sitting in one with
    // ~840px of dead space beside it. Derived from the list, never from a count
    // written into the markup, so adding a service keeps the row full.
    const orphanLastRow = services.length % 3 === 1;

    return (
        <section id="services" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <Reveal>
                <SectionHeading title="Surveying services" align="left" id="services-heading" />
                {/* Rows stretch so card edges and action rows line up across the grid
                    (natural heights left visibly ragged rows). Each card's footer sits
                    at mt-auto, so the buttons align at the row baseline. */}
                <div className="mt-10 grid items-stretch gap-4 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
                    {services.map(({ title, description }, i) => {
                        // An eighth service would render an undefined component and throw.
                        const Icon = icons[i] ?? Mountain;
                        const isMiningClaim = title === services[0]?.title || title.includes('Mining Claim');
                        return (
                            <article
                                id={`service-${i + 1}`}
                                key={title}
                                className={cn(
                                    'border-brand-200 target:border-brand-600 rounded-card hover:border-brand-300 flex flex-col border bg-white p-6 shadow-sm transition-colors',
                                    orphanLastRow && i === services.length - 1 && 'lg:col-span-2',
                                )}
                            >
                                <IconTile icon={Icon} />
                                <h3 className="font-display text-ink-900 mt-4 text-xl font-bold">{title}</h3>
                                {/* max-w-prose only bites on the spanning card, which is twice as wide. */}
                                <p className="text-ink-900/75 mt-2 max-w-prose text-[15px] leading-relaxed sm:text-base">{description}</p>
                                {isMiningClaim && (
                                    <p className="bg-brand-50 text-brand-700 mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold">
                                        Signed by a registered mine surveyor · AMSZ {site.contact.amsz}
                                    </p>
                                )}
                                <div className="mt-auto flex flex-col items-start pt-4">
                                    <details className="group">
                                        <summary className="text-ink-900/60 hover:text-brand-700 inline-flex min-h-11 w-fit cursor-pointer list-none items-center gap-1 py-3 text-xs font-medium [&::-webkit-details-marker]:hidden">
                                            View details
                                            <ChevronDown
                                                aria-hidden="true"
                                                className="size-3.5 group-open:rotate-180 motion-safe:transition-transform"
                                            />
                                        </summary>
                                        <p className="text-ink-900/80 pt-1 text-sm leading-relaxed">{details[i]}</p>
                                    </details>
                                    <Cta
                                        variant="primary"
                                        size="sm"
                                        href="#contact"
                                        onClick={() => onSelectService(title)}
                                        aria-label={`Request a quote for ${title}`}
                                        className="mt-1"
                                    >
                                        Request a quote
                                        <ArrowUpRight aria-hidden="true" size={16} />
                                    </Cta>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </Reveal>
        </section>
    );
}
