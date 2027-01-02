interface SectionHeadingProps {
    /** Optional: sections that carry a full eyebrow use it, plainer sections omit it. */
    eyebrow?: string;
    title: string;
    description?: string;
    dark?: boolean;
    align?: 'center' | 'left';
    /** Section id used as the heading anchor, when the section needs one. */
    id?: string;
}

export default function SectionHeading({ eyebrow, title, description, dark = false, align = 'center', id }: SectionHeadingProps) {
    const isCenter = align === 'center';
    const alignment = isCenter ? 'mx-auto items-center text-center' : 'items-start text-left';
    const ornament = dark ? 'bg-gold-400/50' : 'bg-brand-300';

    return (
        <div className={`flex max-w-2xl flex-col gap-4 ${alignment}`}>
            {eyebrow && (
                <div className="flex items-center gap-3">
                    {/* Only render the rule pair when centred: the trailing rule used
                        to render alone on left-aligned headings, leaving a dangling dash. */}
                    {isCenter && <span aria-hidden="true" className={`h-px w-8 ${ornament}`} />}
                    <span className={`tracking-eyebrow text-xs font-semibold uppercase ${dark ? 'text-gold-400' : 'text-brand-700'}`}>{eyebrow}</span>
                    {isCenter && <span aria-hidden="true" className={`h-px w-8 ${ornament}`} />}
                </div>
            )}
            <h2 id={id} className={`font-display text-h2 font-bold tracking-tight ${dark ? 'text-white' : 'text-ink-900'}`}>
                {title}
            </h2>
            {description && <p className={`text-body max-w-xl leading-relaxed ${dark ? 'text-brand-100/80' : 'text-ink-900/75'}`}>{description}</p>}
        </div>
    );
}
