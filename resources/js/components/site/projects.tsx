import { useAssetUrl } from '@/lib/url';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import { useRef, useState } from 'react';
import { completedProjects, type Project } from '../../data/approved';
import Cta from './cta';
import SectionHeading from './section-heading';

const examples: Project[] = [
    {
        title: 'Topographic mapping',
        image: 'images/field-mapping-1600.webp',
        deliverables: 'Contours, terrain models and GIS layers for planning mine access and earthworks.',
        illustrative: true,
    },
    {
        title: 'Mining claim surveys',
        image: 'images/mine-operations-1600.webp',
        deliverables: 'Claim area measurements, pit verification and documentation for a registered mine surveyor’s declaration.',
        illustrative: true,
    },
    {
        title: 'Boundary & control surveys',
        image: 'images/field-surveying-1600.webp',
        deliverables: 'Parcel boundary plans and control points for future site measurements.',
        illustrative: true,
    },
    {
        title: 'GIS & contour plans',
        image: 'images/topo-map-1600.webp',
        deliverables: 'Structured topographic contour plans, coordinate grids and digital spatial datasets for land administration.',
        illustrative: true,
    },
];

/**
 * Every photo in public/images ships as an -800 and a -1600 webp plus a -1600
 * jpg fallback, so the responsive set and the fallback are derived from the
 * single `image` path in the data instead of being stored three times.
 */
function imageBase(image: string): string {
    return image.replace(/-(?:800|1200|1600)\.(?:webp|jpe?g)$/i, '');
}

// The gallery column is 2fr of the 2fr/1fr split on desktop, full width below lg.
const gallerySizes = '(min-width: 1024px) 60vw, 100vw';
const compareHelpId = 'project-compare-help';

export default function Projects() {
    const asset = useAssetUrl();
    const [index, select] = useState(0);
    // Opens almost fully on the source photo: half a synthetic overlay on first
    // paint read as a broken image.
    const [split, setSplit] = useState(88);
    const projects = [...completedProjects, ...examples];
    const current = projects[index];
    const isExample = current.illustrative === true;
    const compare = isExample || Boolean(current.after);
    const imageAlt = isExample
        ? `Illustrative example: ${current.title}. ${current.deliverables}`
        : `${current.title}${current.location ? `, ${current.location}` : ''}. ${current.deliverables}`;
    const base = imageBase(current.image);
    const galleryWebp = `${asset(`${base}-800.webp`)} 800w, ${asset(`${base}-1600.webp`)} 1600w`;
    const galleryFallback = asset(`${base}-1600.jpg`);

    // The handle is a real control, not decoration: dragging it (or using the
    // arrow keys on it) moves the divider. `touch-none` keeps the drag from
    // turning into a page scroll on a phone.
    const stageRef = useRef<HTMLDivElement | null>(null);
    const dragging = useRef(false);

    function splitFromClientX(clientX: number) {
        const rect = stageRef.current?.getBoundingClientRect();
        if (!rect || rect.width === 0) return;
        const pct = ((clientX - rect.left) / rect.width) * 100;
        setSplit(Math.min(96, Math.max(4, Math.round(pct))));
    }

    function handlePointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
        dragging.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
    }

    function handlePointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
        if (!dragging.current) return;
        splitFromClientX(event.clientX);
    }

    function handlePointerUp(event: ReactPointerEvent<HTMLButtonElement>) {
        dragging.current = false;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
    }

    function handleHandleKeys(event: ReactKeyboardEvent<HTMLButtonElement>) {
        const step = event.shiftKey ? 10 : 4;
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            setSplit((value) => Math.max(4, value - step));
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            setSplit((value) => Math.min(96, value + step));
        } else if (event.key === 'Home') {
            event.preventDefault();
            setSplit(4);
        } else if (event.key === 'End') {
            event.preventDefault();
            setSplit(96);
        }
    }
    return (
        <section id="projects" className="bg-ink-900 py-12 text-white sm:py-16 lg:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
                    <SectionHeading dark title={completedProjects.length ? 'Featured projects' : 'Survey project examples'} align="left" />
                    <div className="flex flex-wrap items-center gap-3">
                        <a
                            download
                            href={asset('/docs/Cleofos_Portfolio.pdf')}
                            className="border-gold-400 text-gold-400 inline-flex min-h-11 items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold hover:bg-white/10"
                        >
                            <Download aria-hidden="true" size={17} />
                            Portfolio (PDF, 3.3 MB)
                        </a>
                        <Cta href="#contact" size="sm">
                            Request a quote
                        </Cta>
                    </div>
                </div>
                <p aria-live="polite" className="sr-only">
                    {`Now showing: ${current.title}${isExample ? ' (illustrative example)' : ''}`}
                </p>
                <div className="grid gap-6 lg:grid-cols-[2fr_1fr] lg:gap-10">
                    <figure className={cn('min-w-0', compare && 'cursor-ew-resize')}>
                        {compare && (
                            <label htmlFor="project-compare" className="mb-2 block text-xs text-white/90 sm:text-sm">
                                Drag to compare
                            </label>
                        )}
                        <div ref={stageRef} className="relative aspect-[4/3] overflow-hidden rounded-xl sm:aspect-video">
                            <picture>
                                <source type="image/webp" srcSet={galleryWebp} sizes={gallerySizes} />
                                <img
                                    src={galleryFallback}
                                    width={1600}
                                    height={900}
                                    loading="lazy"
                                    alt={imageAlt}
                                    className="absolute inset-0 size-full object-cover"
                                />
                            </picture>
                            {compare && (
                                <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${split}%)` }}>
                                    {current.after ? (
                                        <img
                                            className="absolute inset-0 size-full object-cover"
                                            src={asset(current.after)}
                                            width={1600}
                                            height={900}
                                            loading="lazy"
                                            alt={`${current.title}: after survey`}
                                        />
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
                            {compare && (
                                <>
                                    {/* The line is decoration: the handle and the range own the drag. */}
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-y-0 w-0.5 bg-white"
                                        style={{ left: `${split}%` }}
                                    />
                                    <button
                                        type="button"
                                        aria-label="Drag to compare the source image and the survey overlay"
                                        onPointerDown={handlePointerDown}
                                        onPointerMove={handlePointerMove}
                                        onPointerUp={handlePointerUp}
                                        onPointerCancel={handlePointerUp}
                                        onKeyDown={handleHandleKeys}
                                        className="bg-ink-900/50 absolute top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none grid-flow-col place-items-center gap-0.5 rounded-full border-2 border-white text-white shadow-lg focus-visible:ring-4 focus-visible:ring-white/60 focus-visible:outline-none"
                                        style={{ left: `${split}%` }}
                                    >
                                        <ChevronLeft aria-hidden="true" className="size-4" />
                                        <ChevronRight aria-hidden="true" className="size-4" />
                                    </button>
                                </>
                            )}
                            {isExample && (
                                <span className="bg-ink-900/85 text-gold-400 absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold tracking-[0.14em] uppercase ring-1 ring-white/25">
                                    Illustrative example
                                </span>
                            )}
                        </div>
                        {compare && (
                            <>
                                <input
                                    id="project-compare"
                                    className="accent-gold-400 mt-2 block h-11 w-full cursor-ew-resize"
                                    type="range"
                                    value={split}
                                    aria-describedby={compareHelpId}
                                    aria-valuetext={isExample ? `${split}% of the source image shown` : `${split}% of the before image shown`}
                                    onChange={(e) => setSplit(Number(e.target.value))}
                                />
                                <p id={compareHelpId} className="sr-only">
                                    {isExample
                                        ? 'Compare the source photograph with an illustrative survey overlay using sample boundary points only. Move the slider to choose how much of the photograph is shown.'
                                        : 'Compare the before and after survey images. Move the slider to choose how much of the before image is shown.'}
                                </p>
                            </>
                        )}
                    </figure>
                    <div>
                        {projects.map((p, i) => {
                            const panelId = `project-panel-${i}`;
                            const isActive = index === i;
                            const isExamplePanel = p.illustrative === true;
                            return (
                                <div key={i} className="border-t border-white/25">
                                    <button
                                        id={`project-button-${i}`}
                                        type="button"
                                        aria-expanded={isActive}
                                        aria-controls={panelId}
                                        onClick={() => {
                                            select(i);
                                            setSplit(88);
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
