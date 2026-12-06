import { useEffect } from 'react';
import gsap from 'gsap';

/**
 * 1. Workspace Entrance (Fires right as the Velvet Curtain lifts)
 */
export function useAppEntranceAnimation(containerRef, isReady = true) {
    useEffect(() => {
        if (!isReady) return;

        const ctx = gsap.context(() => {
            const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        }, containerRef);

        return () => ctx.revert();
    }, [containerRef, isReady]);
}
/**
 * 2. Page / Tab Change Transition + Staggered Card Cascade
 */
export function usePageTransitionAnimation(mainRef, dependencyKey) {
    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.fromTo(
                mainRef.current,
                { opacity: 0, y: 16 },
                { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out', clearProps: 'transform' }
            );

            const items = gsap.utils.toArray('.gsap-stagger-item');
            if (items.length > 0) {
                gsap.fromTo(
                    items,
                    { opacity: 0, y: 20, scale: 0.97 },
                    {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        duration: 0.42,
                        stagger: { amount: 0.28, from: 'start' },
                        ease: 'power3.out',
                        clearProps: 'transform',
                    }
                );
            }
        }, mainRef);

        return () => ctx.revert();
    }, [mainRef, dependencyKey]);
}

/**
 * 3. Continuous 24/7 Live Ambient Animations
 * Runs endlessly on buttons, live badges, icons, and SVG strokes.
 */
export function useAmbientLiveAnimations(containerRef) {
    useEffect(() => {
        const ctx = gsap.context(() => {
            // Soft breathing luminous glow on primary FAB if it exists
            if (document.querySelector('.fab-pill-btn.fab-primary')) {
                gsap.to('.fab-pill-btn.fab-primary', {
                    boxShadow: '0 10px 30px rgba(99, 102, 241, 0.38), 0 4px 12px rgba(15, 23, 42, 0.16)',
                    duration: 2.1,
                    repeat: -1,
                    yoyo: true,
                    ease: 'sine.inOut',
                });
            }

            // Live status dot / counter pulse if it exists
            if (document.querySelector('.gsap-live-pulse')) {
                gsap.to('.gsap-live-pulse', {
                    scale: 1.18,
                    opacity: 0.72,
                    duration: 1.5,
                    repeat: -1,
                    yoyo: true,
                    ease: 'sine.inOut',
                });
            }

            // Gentle weightless icon float if it exists
            if (document.querySelector('.gsap-ambient-float')) {
                gsap.to('.gsap-ambient-float', {
                    y: -3,
                    rotation: 4,
                    duration: 2.8,
                    repeat: -1,
                    yoyo: true,
                    ease: 'sine.inOut',
                });
            }

            // SVG march if it exists
            if (document.querySelector('.gsap-svg-march')) {
                gsap.to('.gsap-svg-march', {
                    strokeDashoffset: -24,
                    duration: 1.6,
                    repeat: -1,
                    ease: 'none',
                });
            }
        }, containerRef);

        return () => ctx.revert();
    }, [containerRef]);
}