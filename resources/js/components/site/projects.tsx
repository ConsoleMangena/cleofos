import { useAssetUrl } from '@/lib/url';
import { Download } from 'lucide-react';
import { useState } from 'react';
import { completedProjects, type Project } from '../../data/approved';

const examples: Project[] = [
    {
        title: 'Topographic mapping',
        image: 'images/field-mapping-1600.webp',
        location: '',
        equipment: '',
        deliverables: 'Contours, terrain models and GIS layers for planning mine access and earthworks.',
        result: '',
    },
    {
        title: 'Mining claim surveys',
        image: 'images/mine-operations-1600.webp',
        location: '',
        equipment: '',
        deliverables: 'Claim area measurements, pit verification and documentation for a registered mine surveyor’s declaration.',
        result: '',
    },
    {
        title: 'Boundary & control surveys',
        image: 'images/field-surveying-1600.webp',
        location: '',
        equipment: '',
        deliverables: 'Parcel boundary plans and control points for future site measurements.',
        result: '',
    },
    {
        title: 'GIS & contour plans',
        image: 'images/topo-map-1600.webp',
        location: '',
        equipment: '',
        deliverables: 'Structured topographic contour plans, coordinate grids and digital spatial datasets for land administration.',
        result: '',
    },
];
export default function Projects() {
    const asset = useAssetUrl();
    const [index, select] = useState(0);
    const [split, setSplit] = useState(55);
    const projects = [...completedProjects, ...examples];
    const current = projects[index];
    const isExample = index >= completedProjects.length;
    const compare = isExample || Boolean(current.after);
    const imageAlt = isExample
        ? `Illustrative example: ${current.title}. ${current.deliverables}`
        : `${current.title}${current.location ? `, ${current.location}` : ''}. ${current.deliverables}`;
    return (
        <section id="projects" className="bg-ink-900 py-12 text-white sm:py-16 lg:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-8 flex flex-wrap items-center justify-between gap-5">
                    <h2 className="font-display text-2xl leading-tight font-bold tracking-tight sm:text-3xl lg:text-[2.2rem]">
                        {completedProjects.length ? 'Featured projects' : 'Survey project examples'}
                    </h2>
                    <a
                        download
                        href={asset('/docs/Cleofos_Portfolio.pdf')}
                        className="border-gold-400 text-gold-400 flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold hover:bg-white/10"
                    >
                        <Download size={17} />
                        Download portfolio (PDF)
                    </a>
                </div>
                <p aria-live="polite" className="sr-only">
                    {`Now showing: ${current.title}${isExample ? ' (illustrative example)' : ''}`}
                </p>
                <div className="grid gap-6 lg:grid-cols-[2fr_1fr] lg:gap-10">
                    <figure className="min-w-0">
                        <div className="relative aspect-[4/3] overflow-hidden rounded-xl sm:aspect-video">
                            <img src={asset(current.image)} loading="lazy" alt={imageAlt} className="size-full object-cover" />
                            {compare && (
                                <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${split}%)` }}>
                                    {current.after ? (
                                        <img className="size-full object-cover" src={asset(current.after)} alt={`${current.title}: after survey`} />
                                    ) : (
                                        <svg aria-hidden="true" className="bg-ink-900/30 size-full" viewBox="0 0 600 340" preserveAspectRatio="none">
                                            <defs>
                                                <pattern id="survey-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                                                    <path d="M40 0H0V40" fill="none" stroke="#ffffff80" />
                                                </pattern>
                                            </defs>
                                            <rect width="600" height="340" fill="url(#survey-grid)" />
                                            <polygon
                                                stroke="#ffda75"
                                                strokeWidth="2"
                                                fill="#ffda7525"
                                                points="80,210 290,55 510,135 420,280 190,300"
                                            />
                                            {[
                                                [80, 210],
                                                [290, 55],
                                                [510, 135],
                                                [420, 280],
                                                [190, 300],
                                            ].map(([x, y], i) => (
                                                <g key={x}>
                                                    <circle cx={x} cy={y} r="5" fill="#ffda75" />
                                                    <text x={x + 9} y={y - 6} fill="white">
                                                        P{i + 1}
                                                    </text>
                                                </g>
                                            ))}
                                        </svg>
                                    )}
                                </div>
                            )}
                            {compare && <span className="absolute inset-y-0 w-0.5 bg-white" style={{ left: `${split}%` }} />}
                            {isExample && (
                                <span className="bg-ink-900/85 text-gold-400 absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold tracking-[0.14em] uppercase ring-1 ring-white/25">
                                    Illustrative example
                                </span>
                            )}
                        </div>
                        {compare && (
                            <label className="mt-3 block text-sm text-white/90">
                                {isExample ? 'Compare source image and illustrative survey overlay (sample points only)' : 'Compare before and after'}
                                <input
                                    className="accent-gold-400 block h-11 w-full cursor-ew-resize"
                                    type="range"
                                    value={split}
                                    aria-valuetext={isExample ? `${split}% of the source image shown` : `${split}% of the before image shown`}
                                    onChange={(e) => setSplit(Number(e.target.value))}
                                />
                            </label>
                        )}
                    </figure>
                    <div>
                        {projects.map((p, i) => {
                            const panelId = `project-panel-${i}`;
                            const isActive = index === i;
                            const isExamplePanel = i >= completedProjects.length;
                            return (
                                <div key={i} className="border-t border-white/25">
                                    <button
                                        id={`project-button-${i}`}
                                        type="button"
                                        aria-expanded={isActive}
                                        aria-controls={panelId}
                                        onClick={() => {
                                            select(i);
                                            setSplit(55);
                                        }}
                                        className={`font-display hover:text-gold-400 w-full cursor-pointer py-4 text-left text-xl font-bold ${isActive ? 'text-gold-400' : ''}`}
                                    >
                                        {p.title}
                                    </button>
                                    <div
                                        id={panelId}
                                        role="region"
                                        aria-labelledby={`project-button-${i}`}
                                        aria-hidden={!isActive}
                                        className={isActive ? 'space-y-2 pb-5 text-sm leading-relaxed text-white/85' : 'hidden'}
                                    >
                                        {isExamplePanel && (
                                            <p className="text-gold-400 text-xs font-bold tracking-[0.18em] uppercase">Illustrative example</p>
                                        )}
                                        {(p.location || p.equipment) && <p>{[p.location, p.equipment].filter(Boolean).join(' · ')}</p>}
                                        <p>{p.deliverables}</p>
                                        {p.result && <p>{p.result}</p>}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
