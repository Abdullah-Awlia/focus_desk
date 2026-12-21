import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import './ThemeWipeOverlay.css';

export default function ThemeWipeOverlay({
    isActive,
    targetTheme, // 'dark' | 'light'
    onApplyTheme,
    onComplete,
}) {
    const wipeRef = useRef(null);
    const onApplyThemeRef = useRef(onApplyTheme);
    const onCompleteRef = useRef(onComplete);

    useEffect(() => {
        onApplyThemeRef.current = onApplyTheme;
        onCompleteRef.current = onComplete;
    }, [onApplyTheme, onComplete]);

    useEffect(() => {
        if (!isActive || !wipeRef.current) return;

        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReduced) {
            if (onApplyThemeRef.current) onApplyThemeRef.current(targetTheme);
            if (onCompleteRef.current) onCompleteRef.current();
            return;
        }

        const el = wipeRef.current;
        document.documentElement.classList.add('is-theme-wiping');

        const ctx = gsap.context(() => {
            gsap.set(el, {
                yPercent: -100,
                opacity: 1,
                visibility: 'visible',
            });

            const tl = gsap.timeline({
                onComplete: () => {
                    document.documentElement.classList.remove('is-theme-wiping');
                    gsap.set(el, { visibility: 'hidden', yPercent: -100, opacity: 1 });
                    if (onCompleteRef.current) onCompleteRef.current();
                },
            });

            tl.to(el, {
                yPercent: 0,
                duration: 0.36,
                ease: 'power2.inOut',
            })
                .call(() => {
                    if (onApplyThemeRef.current) {
                        onApplyThemeRef.current(targetTheme);
                    }
                })
                .to(el, {
                    yPercent: 100,
                    duration: 0.42,
                    ease: 'power2.inOut',
                });
        });

        return () => {
            document.documentElement.classList.remove('is-theme-wiping');
            ctx.revert();
        };
    }, [isActive, targetTheme]);

    if (!isActive) return null;

    return (
        <div
            ref={wipeRef}
            className={`theme-wipe-overlay is-target-${targetTheme}`}
            aria-hidden="true"
        />
    );
}