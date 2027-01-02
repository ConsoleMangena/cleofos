import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export type CtaVariant = 'primary' | 'outline' | 'outlineLight' | 'solidDark';
export type CtaSize = 'sm' | 'md';

const base =
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-bold motion-safe:transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60';

const variants: Record<CtaVariant, string> = {
    // The one action the business is paid for. Gold is reserved for this.
    primary: 'bg-gold-400 text-ink-900 hover:bg-gold-500 focus-visible:ring-gold-500/50',
    outline: 'border border-brand-700 text-brand-700 hover:bg-brand-50 focus-visible:ring-brand-600/40',
    outlineLight: 'border border-white/40 text-white hover:bg-white/10 focus-visible:ring-white/50 focus-visible:ring-offset-ink-900',
    solidDark: 'bg-ink-900 text-white hover:bg-ink-800 focus-visible:ring-ink-900/40',
};

const sizes: Record<CtaSize, string> = {
    sm: 'min-h-11 px-4 py-2.5 text-sm',
    md: 'min-h-12 px-6 py-3.5 text-sm',
};

export function ctaClasses(variant: CtaVariant = 'primary', size: CtaSize = 'md', className?: string) {
    return cn(base, variants[variant], sizes[size], className);
}

type CommonProps = {
    variant?: CtaVariant;
    size?: CtaSize;
    className?: string;
    children: ReactNode;
};

type LinkProps = CommonProps & {
    href: string;
    external?: boolean;
    onClick?: () => void;
    'aria-label'?: string;
};

type ButtonProps = CommonProps & {
    href?: undefined;
    type?: 'button' | 'submit';
    disabled?: boolean;
    onClick?: () => void;
    'aria-label'?: string;
};

/**
 * One Cta for every primary action. Before this, "Request a quote" rendered
 * five different ways (gold pill, darker gold pill, 8px rectangle, outline),
 * so the same action looked like a different button at every scroll depth.
 */
export default function Cta(props: LinkProps | ButtonProps) {
    const { variant = 'primary', size = 'md', className, children } = props;
    const classes = ctaClasses(variant, size, className);

    if (props.href !== undefined) {
        const external = props.external ?? /^https?:/.test(props.href);

        return (
            <a
                href={props.href}
                aria-label={props['aria-label']}
                onClick={props.onClick}
                className={classes}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
                {children}
            </a>
        );
    }

    return (
        <button type={props.type ?? 'button'} disabled={props.disabled} aria-label={props['aria-label']} onClick={props.onClick} className={classes}>
            {children}
        </button>
    );
}
