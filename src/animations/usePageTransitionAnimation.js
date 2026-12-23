import { useEffect } from 'react';
import gsap from 'gsap';

export function usePageTransitionAnimation(mainRef, dependencyKey) {
    useEffect(() => {
        const container = mainRef.current;
        if (!container) return undefined;

        const prefersReducedMotion = window.matchMedia?.(
            '(prefers-reduced-motion: reduce)'
        ).matches;
        if (prefersReducedMotion) return undefined;

        const ctx = gsap.context(() => {
            gsap.fromTo(
                container,
                { opacity: 0, y: 16 },
                { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out', clearProps: 'transform' }
            );

            const items = gsap.utils.toArray('.gsap-stagger-item', container);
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
        }, container);

        return () => ctx.revert();
    }, [mainRef, dependencyKey]);
}