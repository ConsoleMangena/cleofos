import { useAssetUrl } from '@/lib/url';
import { useState } from 'react';
import SectionHeading from './section-heading';

const locations = [
    ['Kadoma', 185, 133],
    ['Harare', 242, 113],
    ['Bulawayo', 123, 206],
    ['Mutare', 307, 159],
    ['Gweru', 154, 178],
] as const;

const equipment = [
    {
        title: 'Total stations',
        text: 'Measure angles and distances for boundary checks and construction setting out.',
        image: 'total-station',
        alt: 'Tripod-mounted electronic total station outdoors',
        width: 800,
        height: 533,
    },
    {
        title: 'Optical & control levelling',
        text: 'Establish control points and elevation benchmarks to tie field observations to a common coordinate system.',
        image: 'optical-level',
        alt: 'Automatic optical surveying level on tripod in the field',
        width: 800,
        height: 1067,
    },
    {
        title: 'Photogrammetry & GIS',
        text: 'Convert imagery and field measurements into terrain models, contour maps and spatial datasets.',
        image: 'topo-map',
        alt: 'Topographic contour map with compass and drafting pencil',
        width: 800,
        height: 533,
    },
] as const;

/**
 * One answer to "do you come to me?", whatever pin is tapped: the commitment
 * is fieldwork anywhere in Zimbabwe, and travel is quoted rather than guessed.
 */
const coverageAnswer = 'Fieldwork anywhere in Zimbabwe. Travel from our Kadoma office is quoted separately and shown on your quote.';

export default function Technology() {
    const asset = useAssetUrl();
    const [active, setActive] = useState(0);
    return (
        <section id="coverage" className="bg-brand-50 text-ink-900 py-12 sm:py-16 lg:py-20">
            <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
                <div>
                    <SectionHeading align="left" title="Equipment & technology" />
                    <div className="mt-10 space-y-5 sm:mt-12">
                        {equipment.map(({ title, text, image, alt, width, height }) => (
                            <div
                                key={title}
                                className="border-brand-100 hover:border-brand-200 rounded-card flex items-start gap-4 border bg-white/80 p-5 shadow-xs transition-colors hover:bg-white"
                            >
                                <div className="bg-brand-100 h-20 w-24 shrink-0 overflow-hidden rounded-xl sm:h-22 sm:w-28">
                                    <picture>
                                        <source type="image/webp" srcSet={asset(`/images/${image}-800.webp`)} />
                                        <img
                                            src={asset(`/images/${image}-800.jpg`)}
                                            width={width}
                                            height={height}
                                            loading="lazy"
                                            alt={alt}
                                            className="size-full object-cover"
                                        />
                                    </picture>
                                </div>
                                <div className="min-w-0 py-0.5">
                                    <h3 className="text-brand-800 font-bold">{title}</h3>
                                    <p className="text-ink-900/75 mt-1 text-sm leading-relaxed">{text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="text-center">
                    <h3 className="font-display text-h3 font-bold">Coverage across Zimbabwe</h3>
                    <div className="relative mx-auto mt-10 aspect-[330/310] max-w-[360px] sm:mt-12">
                        {/* Simplified Natural Earth outline via johan/world.geo.json; equirectangular projection. */}
                        <svg viewBox="0 0 330 310" role="img" aria-label="Simplified map of Zimbabwe showing Cleofos coverage locations">
                            <polygon
                                fill="var(--color-ink-900)"
                                points="248,290 226,286 213,291 194,284 177,284 152,266 121,259 109,234 109,220 92,216 47,172 34,149 26,141 11,109 55,114 68,118 82,118 104,92 139,59 153,56 158,42 181,26 211,20 214,35 247,34 265,43 274,53 293,56 314,69 314,119 306,147 304,177 311,189 306,212 300,216 290,245"
                            />
                        </svg>
                        {locations.map(([name, x, y], i) => (
                            <span
                                key={name}
                                style={{ left: `${x / 3.3}%`, top: `${y / 3.1}%` }}
                                className="absolute size-5 -translate-x-1/2 -translate-y-1/2"
                            >
                                {/* The 20px dot stays the visual pin; the button around it is the 44px tap target. */}
                                <button
                                    type="button"
                                    aria-label={`Show ${name}`}
                                    aria-pressed={active === i}
                                    aria-controls="coverage-location"
                                    onClick={() => setActive(i)}
                                    className="focus-visible:ring-brand-700 -m-3 grid size-11 cursor-pointer place-items-center rounded-full focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    <span
                                        aria-hidden="true"
                                        className={`border-ink-900 block size-5 rounded-full border-2 transition-colors ${
                                            active === i ? 'bg-gold-400' : 'bg-white'
                                        }`}
                                    />
                                </button>
                            </span>
                        ))}
                    </div>
                    <div className="mt-4 flex flex-wrap justify-center gap-2" role="group" aria-label="Select a coverage location">
                        {locations.map(([name], i) => (
                            <button
                                key={name}
                                type="button"
                                aria-pressed={active === i}
                                aria-controls="coverage-location"
                                onClick={() => setActive(i)}
                                className={`min-h-11 cursor-pointer rounded-full border px-3 py-2 text-xs font-bold transition-colors ${
                                    active === i
                                        ? 'border-ink-900 bg-ink-900 text-gold-400'
                                        : 'border-brand-200 text-ink-900 hover:border-brand-600 hover:text-brand-700 bg-white'
                                }`}
                            >
                                {name}
                            </button>
                        ))}
                    </div>
                    <p id="coverage-location" aria-live="polite" className="mt-4 text-sm">
                        <span className="font-semibold">{locations[active][0]}</span> · {coverageAnswer}
                    </p>
                    <a href="#contact" className="text-brand-700 mt-3 inline-flex min-h-11 items-center font-semibold underline">
                        Discuss site access
                    </a>
                </div>
            </div>
        </section>
    );
}
