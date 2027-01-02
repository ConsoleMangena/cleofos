import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';

interface RevealProps {
    children: ReactNode;
    className?: string;
    delay?: number;
}

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

export default function Reveal({ children, className = '', delay = 0 }: RevealProps) {
    const ref = useRef<HTMLDivElement | null>(null);
    const [visible, setVisible] = useState(false);
    // Initialize consistently for SSR; the effect below syncs the preference after hydration.
    // app.css keeps reveal content visible during the initial reduced-motion render.
    const [reducedMotion, setReducedMotion] = useState(false);

    useEffect(() => {
        const motion = window.matchMedia(reducedMotionQuery);
        const sync = () => {
            setReducedMotion(motion.matches);
            // If the preference turns on mid-session, reveal everything at once.
            if (motion.matches) setVisible(true);
        };
        sync();
        motion.addEventListener('change', sync);
        return () => motion.removeEventListener('change', sync);
    }, []);

    useEffect(() => {
        const el = ref.current;
        if (!el || visible || reducedMotion) return;

        // Never hide content from browsers without IntersectionObserver support.
        if (!('IntersectionObserver' in window)) {
            setVisible(true);
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.unobserve(el);
                }
            },
            // Trigger as soon as any sliver is near the viewport. Threshold 0.12 on a
            // 2,300px-tall wrapper meant a heading stayed invisible until 12% of the whole
            // wrapper had scrolled in, so readers saw an empty band above the fold.
            // The positive bottom margin pre-triggers slightly before the element arrives.
            { threshold: 0.01, rootMargin: '0px 0px 12% 0px' },
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, [visible, reducedMotion]);

    // Once synced, reduced-motion users get neither the hidden state nor a transition.
    // The stylesheet covers the initial render before the media query effect runs.
    const hidden = !visible && !reducedMotion;

    return (
        <div
            ref={ref}
            data-reveal
            style={reducedMotion ? undefined : { transitionDelay: `${delay}ms` }}
            className={`${reducedMotion ? '' : 'transition-[opacity,transform] duration-500 ease-out'} ${
                hidden ? 'translate-y-3 opacity-0' : 'translate-y-0 opacity-100'
            } ${className}`}
        >
            {children}
        </div>
    );
}
