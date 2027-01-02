import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

interface IconTileProps {
    icon: LucideIcon;
    /** Light surfaces (white/brand-50 sections) or the dark ink-900 sections. */
    tone?: 'light' | 'dark';
    className?: string;
}

/**
 * One icon treatment for every card. Before this, four sections used four
 * different tiles (40/44/48px, rounded-xl vs rounded-2xl, ring or no ring)
 * and glyphs drifted from 20 to 28px, which changed the stroke weight of the
 * same icon by ~40% between neighbouring sections.
 * Tile: 44px, rounded-xl, ring-1. Glyph: 20px.
 */
export default function IconTile({ icon: Icon, tone = 'light', className }: IconTileProps) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                'grid size-11 shrink-0 place-items-center rounded-xl ring-1',
                tone === 'dark' ? 'text-gold-400 bg-white/10 ring-white/15' : 'bg-brand-50 text-brand-700 ring-brand-200',
                className,
            )}
        >
            <Icon className="size-5" strokeWidth={1.75} />
        </span>
    );
}
