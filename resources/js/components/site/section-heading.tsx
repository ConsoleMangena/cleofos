interface SectionHeadingProps {
    eyebrow: string;
    title: string;
    description?: string;
    dark?: boolean;
    align?: 'center' | 'left';
}

export default function SectionHeading({ eyebrow, title, description, dark = false, align = 'center' }: SectionHeadingProps) {
    const isCenter = align === 'center';
    const alignment = isCenter ? 'mx-auto items-center text-center' : 'items-start text-left';

    return (
        <div className={`flex max-w-2xl flex-col gap-4 ${alignment}`}>
            <div className="flex items-center gap-3">
                {isCenter && <span aria-hidden="true" className="h-px w-8 bg-gold-500" />}
                <span className={`text-[11px] font-bold tracking-[0.26em] uppercase ${dark ? 'text-gold-400' : 'text-brand-700'}`}>{eyebrow}</span>
                <span aria-hidden="true" className="h-px w-8 bg-gold-500" />
            </div>
            <h2 className={`font-display text-2xl leading-tight font-bold tracking-tight sm:text-3xl lg:text-[2.2rem] ${dark ? 'text-white' : 'text-ink-900'}`}>
                {title}
            </h2>
            {description && (
                <p className={`max-w-xl text-sm leading-relaxed sm:text-[0.95rem] ${dark ? 'text-brand-100/75' : 'text-ink-900/65'}`}>{description}</p>
            )}
        </div>
    );
}
