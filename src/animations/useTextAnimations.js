import { useEffect } from 'react';
import gsap from 'gsap';

/**
 * Splits plain text inside an element into individual character spans
 * and animates them in with a crisp wave/typewriter reveal.
 */
export function useSplitTextReveal(ref, triggerKey, options = {}) {
    const {
        duration = 0.45,
        stagger = 0.022,
        yOffset = 14,
        delay = 0.15,
    } = options;

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const originalText = el.getAttribute('data-text') || el.textContent;
        if (!originalText) return;
        el.setAttribute('data-text', originalText);

        // Wrap each character in an inline-block span while preserving spaces
        el.innerHTML = originalText
            .split('')
            .map((char) =>
                char === ' '
                    ? '<span style="display:inline-block;width:0.28em;">&nbsp;</span>'
                    : `<span class="gsap-char" style="display:inline-block;">${char}</span>`
            )
            .join('');

        const chars = el.querySelectorAll('.gsap-char');

        const ctx = gsap.context(() => {
            gsap.fromTo(
                chars,
                { opacity: 0, y: yOffset, rotateX: -45 },
                {
                    opacity: 1,
                    y: 0,
                    rotateX: 0,
                    duration,
                    stagger,
                    delay,
                    ease: 'back.out(1.7)',
                }
            );
        }, el);

        return () => ctx.revert();
    }, [ref, triggerKey, duration, stagger, yOffset, delay]);
}