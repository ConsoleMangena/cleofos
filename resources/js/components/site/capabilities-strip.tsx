import { Crosshair } from 'lucide-react';

const items = [
    'Mining Claim Surveys',
    'AMSZ Declarations',
    'Cadastral Surveying',
    'Engineering Setting Out',
    'Topographic Mapping',
    'GIS & LIS Support',
    'Satellite Geodesy',
    'Kadoma & Nationwide',
];

export default function CapabilitiesStrip() {
    return (
        <div className="relative overflow-hidden border-y border-brand-800/40 bg-brand-900 py-3.5 text-brand-100">
            <div className="flex w-max animate-[marquee_34s_linear_infinite] items-center gap-8 px-4 hover:[animation-play-state:paused]">
                {[...items, ...items].map((label, idx) => (
                    <span key={`${label}-${idx}`} className="inline-flex shrink-0 items-center gap-3 text-xs font-semibold tracking-[0.2em] uppercase">
                        <Crosshair className="h-3.5 w-3.5 text-gold-400" />
                        <span>{label}</span>
                    </span>
                ))}
            </div>
        </div>
    );
}
