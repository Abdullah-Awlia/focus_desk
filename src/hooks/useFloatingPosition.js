import { useCallback, useLayoutEffect, useState } from 'react';

export default function useFloatingPosition(isOpen, anchorRef, floatingRef, align = 'right') {
    const [position, setPosition] = useState(null);

    const updatePosition = useCallback(() => {
        const anchor = anchorRef.current;
        const floating = floatingRef.current;
        if (!anchor || !floating) return;

        const anchorRect = anchor.getBoundingClientRect();
        const floatingRect = floating.getBoundingClientRect();
        const margin = 8;
        const gap = 5;
        const maxLeft = Math.max(margin, window.innerWidth - floatingRect.width - margin);
        const preferredLeft = align === 'left'
            ? anchorRect.left
            : anchorRect.right - floatingRect.width;
        const left = Math.min(maxLeft, Math.max(margin, preferredLeft));
        const spaceBelow = window.innerHeight - anchorRect.bottom - gap - margin;
        const spaceAbove = anchorRect.top - gap - margin;
        const placeAbove = floatingRect.height > spaceBelow && spaceAbove > spaceBelow;
        const preferredTop = placeAbove
            ? anchorRect.top - floatingRect.height - gap
            : anchorRect.bottom + gap;
        const maxTop = Math.max(margin, window.innerHeight - floatingRect.height - margin);
        const top = Math.min(maxTop, Math.max(margin, preferredTop));

        setPosition({ left, top });
    }, [align, anchorRef, floatingRef]);

    useLayoutEffect(() => {
        if (!isOpen) {
            setPosition(null);
            return undefined;
        }

        updatePosition();
        const frame = requestAnimationFrame(updatePosition);
        window.addEventListener('resize', updatePosition);
        window.addEventListener('scroll', updatePosition, true);
        window.visualViewport?.addEventListener('resize', updatePosition);
        window.visualViewport?.addEventListener('scroll', updatePosition);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('resize', updatePosition);
            window.removeEventListener('scroll', updatePosition, true);
            window.visualViewport?.removeEventListener('resize', updatePosition);
            window.visualViewport?.removeEventListener('scroll', updatePosition);
        };
    }, [isOpen, updatePosition]);

    return position;
}
