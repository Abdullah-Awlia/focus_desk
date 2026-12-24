import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MoreHorizontal } from 'lucide-react';
import useFloatingPosition from '../../hooks/useFloatingPosition';
import MenuScrollHint, { useMenuScrollState } from './MenuScrollHint';
import './MoreActionsMenu.css';

export default function MoreActionsMenu({
    label,
    items,
    align = 'right',
    className = ''
}) {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef(null);
    const triggerRef = useRef(null);
    const menuRef = useRef(null);
    const position = useFloatingPosition(isOpen, triggerRef, menuRef, align);
    const { isScrollable, canScrollDown } = useMenuScrollState(menuRef, isOpen, items.length);

    useEffect(() => {
        if (!isOpen) return undefined;

        const dismissMenu = (event) => {
            if (event.type === 'keydown' && event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                setIsOpen(false);
                triggerRef.current?.focus();
                return;
            }
            if (
                event.type === 'pointerdown' &&
                !wrapperRef.current?.contains(event.target) &&
                !menuRef.current?.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        document.addEventListener('pointerdown', dismissMenu);
        document.addEventListener('keydown', dismissMenu);
        return () => {
            document.removeEventListener('pointerdown', dismissMenu);
            document.removeEventListener('keydown', dismissMenu);
        };
    }, [isOpen]);

    const focusMenuItem = (index) => {
        const menuItems = menuRef.current?.querySelectorAll('[role="menuitem"]');
        if (!menuItems?.length) return;
        menuItems[Math.max(0, Math.min(index, menuItems.length - 1))]?.focus();
    };

    const handleMenuKeyDown = (event) => {
        const menuItems = Array.from(menuRef.current?.querySelectorAll('[role="menuitem"]') || []);
        const currentIndex = menuItems.indexOf(document.activeElement);
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            focusMenuItem((currentIndex + 1 + menuItems.length) % menuItems.length);
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            focusMenuItem((currentIndex - 1 + menuItems.length) % menuItems.length);
        } else if (event.key === 'Home') {
            event.preventDefault();
            focusMenuItem(0);
        } else if (event.key === 'End') {
            event.preventDefault();
            focusMenuItem(menuItems.length - 1);
        }
    };

    return (
        <div ref={wrapperRef} className={`more-actions-wrap ${className}`}>
            <button
                ref={triggerRef}
                type="button"
                className="more-actions-trigger"
                aria-label={label}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                onClick={(event) => {
                    event.stopPropagation();
                    if (!isOpen) requestAnimationFrame(() => focusMenuItem(0));
                    setIsOpen(!isOpen);
                }}
                onKeyDown={(event) => {
                    if (event.key === 'ArrowDown') {
                        event.preventDefault();
                        setIsOpen(true);
                        requestAnimationFrame(() => focusMenuItem(0));
                    }
                }}
            >
                <MoreHorizontal size={15} />
            </button>
            {isOpen && createPortal(
                <div
                    ref={menuRef}
                    className={`more-actions-menu menu-scroll-container ${isScrollable ? 'has-scroll-hint' : ''}`}
                    role="menu"
                    onKeyDown={handleMenuKeyDown}
                    style={{
                        left: position?.left ?? 0,
                        top: position?.top ?? 0,
                        visibility: position ? 'visible' : 'hidden'
                    }}
                >
                    {isScrollable && <MenuScrollHint canScrollDown={canScrollDown} />}
                    {items.filter(Boolean).map((item) => {
                        const Icon = item.icon;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                role="menuitem"
                                className={`more-actions-item ${item.tone || ''}`}
                                disabled={item.disabled}
                                onClick={(event) => {
                                    event.stopPropagation();
                                    setIsOpen(false);
                                    item.onSelect?.(event);
                                }}
                            >
                                {Icon && <Icon size={13} />}
                                <span>{item.label}</span>
                            </button>
                        );
                    })}
                </div>,
                document.body
            )}
        </div>
    );
}
