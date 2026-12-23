import React, { useEffect, useState } from 'react';
import { ArrowUp, ChevronDown } from 'lucide-react';

export default function ScrollCue({ activeTab }) {
    const [scrollTarget, setScrollTarget] = useState(null);
    const [isAtBottom, setIsAtBottom] = useState(false);

    useEffect(() => {
        let currentTarget = null;
        const updateScrollState = () => {
            const candidates = [
                document.querySelector('.landing-container'),
                document.querySelector('.page-content-shell'),
                document.scrollingElement
            ].filter(Boolean);

            currentTarget = candidates.find((candidate) => {
                if (candidate.scrollHeight <= candidate.clientHeight + 2) return false;
                if (candidate === document.scrollingElement) return true;
                return /auto|scroll/.test(window.getComputedStyle(candidate).overflowY);
            }) || null;

            setScrollTarget(currentTarget);
            setIsAtBottom(
                currentTarget
                    ? currentTarget.scrollTop + currentTarget.clientHeight >= currentTarget.scrollHeight - 4
                    : false
            );
        };

        const root = document.getElementById('root');
        const mutationObserver = root
            ? new MutationObserver(updateScrollState)
            : null;
        mutationObserver?.observe(root, { childList: true, subtree: true, attributes: true });

        const resizeObserver = typeof ResizeObserver === 'undefined'
            ? null
            : new ResizeObserver(updateScrollState);
        resizeObserver?.observe(document.documentElement);
        if (document.body) resizeObserver?.observe(document.body);

        window.addEventListener('scroll', updateScrollState, true);
        window.addEventListener('resize', updateScrollState);
        updateScrollState();

        return () => {
            mutationObserver?.disconnect();
            resizeObserver?.disconnect();
            window.removeEventListener('scroll', updateScrollState, true);
            window.removeEventListener('resize', updateScrollState);
        };
    }, [activeTab]);

    if (!scrollTarget) return null;

    const handleClick = () => {
        const prefersReducedMotion = window.matchMedia?.(
            '(prefers-reduced-motion: reduce)'
        ).matches;
        const nextTop = isAtBottom
            ? 0
            : Math.min(
                scrollTarget.scrollHeight - scrollTarget.clientHeight,
                scrollTarget.scrollTop + Math.max(220, scrollTarget.clientHeight * 0.72)
            );
        scrollTarget.scrollTo({
            top: nextTop,
            behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
    };
    const isDockVisible = !['landing', 'settings', 'guide'].includes(activeTab);

    return (
        <button
            type="button"
            className={`scroll-cue ${isDockVisible ? 'is-above-dock' : ''}`}
            onClick={handleClick}
            aria-label={isAtBottom ? 'Return to the top of this page' : 'Scroll down for more content'}
        >
            <span>{isAtBottom ? 'Back to top' : 'Scroll for more'}</span>
            {isAtBottom ? <ArrowUp size={13} /> : <ChevronDown size={14} />}
        </button>
    );
}
