import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * Animated Hand-Drawn SVG Marker Underline
 * Draws itself smoothly under active headings or key terms.
 */
export function SvgUnderlineHighlight({ color = '#6366f1', triggerKey }) {
    const pathRef = useRef(null);

    useEffect(() => {
        const path = pathRef.current;
        if (!path) return;
        const length = path.getTotalLength();

        gsap.fromTo(
            path,
            { strokeDasharray: length, strokeDashoffset: length },
            { strokeDashoffset: 0, duration: 0.75, delay: 0.25, ease: 'power3.out' }
        );
    }, [triggerKey]);

    return (
        <svg
            viewBox="0 0 200 12"
            fill="none"
            preserveAspectRatio="none"
            style={{
                position: 'absolute',
                left: 0,
                bottom: -4,
                width: '100%',
                height: '8px',
                pointerEvents: 'none',
            }}
        >
            <path
                ref={pathRef}
                d="M2 8.5C52 3.2 148 3.2 198 8.5"
                stroke={color}
                strokeWidth="3"
                strokeLinecap="round"
            />
        </svg>
    );
}

/**
 * Continuous Marching SVG Accent Ring / Frame
 * Wrap around any featured card or active status badge.
 */
export function SvgAccentFrame({ borderRadius = 14, color = '#6366f1' }) {
    return (
        <svg
            style={{
                position: 'absolute',
                inset: -1,
                width: 'calc(100% + 2px)',
                height: 'calc(100% + 2px)',
                pointerEvents: 'none',
                zIndex: 2,
            }}
        >
            <rect
                className="gsap-svg-march"
                x="1"
                y="1"
                width="calc(100% - 2px)"
                height="calc(100% - 2px)"
                rx={borderRadius}
                fill="none"
                stroke={color}
                strokeWidth="1.5"
                strokeDasharray="6 6"
                strokeOpacity="0.65"
            />
        </svg>
    );
}