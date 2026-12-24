import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import './MenuScrollHint.css';

export function useMenuScrollState(menuRef, isOpen, contentKey) {
    const [scrollState, setScrollState] = useState({
        isScrollable: false,
        canScrollDown: false
    });

    useEffect(() => {
        const menu = menuRef.current;
        if (!isOpen || !menu) {
            setScrollState({ isScrollable: false, canScrollDown: false });
            return undefined;
        }

        const updateScrollState = () => {
            const isScrollable = menu.scrollHeight > menu.clientHeight + 1;
            const canScrollDown =
                isScrollable && menu.scrollTop + menu.clientHeight < menu.scrollHeight - 2;
            setScrollState((current) =>
                current.isScrollable === isScrollable && current.canScrollDown === canScrollDown
                    ? current
                    : { isScrollable, canScrollDown }
            );
        };

        updateScrollState();
        menu.addEventListener('scroll', updateScrollState, { passive: true });
        window.addEventListener('resize', updateScrollState);

        const resizeObserver = typeof ResizeObserver === 'undefined'
            ? null
            : new ResizeObserver(updateScrollState);
        resizeObserver?.observe(menu);

        const mutationObserver = typeof MutationObserver === 'undefined'
            ? null
            : new MutationObserver(updateScrollState);
        mutationObserver?.observe(menu, { childList: true, subtree: true, characterData: true });

        return () => {
            menu.removeEventListener('scroll', updateScrollState);
            window.removeEventListener('resize', updateScrollState);
            resizeObserver?.disconnect();
            mutationObserver?.disconnect();
        };
    }, [contentKey, isOpen, menuRef]);

    return scrollState;
}

export default function MenuScrollHint({ canScrollDown }) {
    const Icon = canScrollDown ? ArrowDown : ArrowUp;
    return (
        <span className="menu-scroll-hint" aria-hidden="true">
            <span>{canScrollDown ? 'Scroll for more' : 'Scroll back up'}</span>
            <Icon size={11} />
        </span>
    );
}
