export function CornerMarks({ className = 'border-gold-500/50' }: { className?: string }) {
    return (
        <>
            <span aria-hidden="true" className={`pointer-events-none absolute top-3 left-3 h-4 w-4 border-t border-l ${className}`} />
            <span aria-hidden="true" className={`pointer-events-none absolute top-3 right-3 h-4 w-4 border-t border-r ${className}`} />
            <span aria-hidden="true" className={`pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l ${className}`} />
            <span aria-hidden="true" className={`pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-r border-b ${className}`} />
        </>
    );
}

export function TopoContours({ className = '' }: { className?: string }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 1200 700"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
            className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
        >
            <g stroke="currentColor" strokeWidth="1.2" opacity="0.14">
                <path d="M-80 540 C 120 420, 290 580, 520 450 S 880 260, 1280 340" />
                <path d="M-80 590 C 140 460, 310 610, 550 490 S 910 310, 1280 390" />
                <path d="M-80 640 C 170 500, 340 650, 580 530 S 940 360, 1280 440" />
                <path d="M-80 180 C 160 80, 380 230, 620 120 S 980 -20, 1280 110" />
                <path d="M-80 230 C 190 130, 410 270, 650 170 S 1010 30, 1280 160" />
                <circle cx="960" cy="360" r="110" strokeDasharray="4 6" />
                <circle cx="960" cy="360" r="170" />
                <circle cx="960" cy="360" r="230" opacity="0.6" />
                <path d="M960 115 V145 M960 575 V605 M715 360 H745 M1175 360 H1205" strokeWidth="1.5" />
            </g>
        </svg>
    );
}
