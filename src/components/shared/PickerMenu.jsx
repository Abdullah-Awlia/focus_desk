import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import useFloatingPosition from '../../hooks/useFloatingPosition';
import MenuScrollHint, { useMenuScrollState } from './MenuScrollHint';
import './PickerMenu.css';

export default function PickerMenu({
    label,
    value,
    options,
    onChange,
    className = '',
    ariaLabel
}) {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef(null);
    const triggerRef = useRef(null);
    const menuRef = useRef(null);
    const position = useFloatingPosition(isOpen, triggerRef, menuRef, 'left');
    const { isScrollable, canScrollDown } = useMenuScrollState(menuRef, isOpen, options.length);
    const activeOption = options.find((option) => option.value === value);

    useEffect(() => {
        if (!isOpen) return undefined;

        const closeOnOutsideOrEscape = (event) => {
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

        document.addEventListener('pointerdown', closeOnOutsideOrEscape);
        document.addEventListener('keydown', closeOnOutsideOrEscape);
        return () => {
            document.removeEventListener('pointerdown', closeOnOutsideOrEscape);
            document.removeEventListener('keydown', closeOnOutsideOrEscape);
        };
    }, [isOpen]);

    const focusOption = (direction) => {
        const items = Array.from(menuRef.current?.querySelectorAll('[role="menuitemradio"]') || []);
        const currentIndex = items.indexOf(document.activeElement);
        const nextIndex = direction === 'first'
            ? 0
            : direction === 'last'
                ? items.length - 1
                : (currentIndex + direction + items.length) % items.length;
        items[nextIndex]?.focus();
    };

    return (
        <div ref={wrapperRef} className={`picker-menu ${className}`}>
            <button
                ref={triggerRef}
                type="button"
                className="picker-menu-trigger"
                aria-label={ariaLabel || label}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                onClick={() => setIsOpen((open) => !open)}
                onKeyDown={(event) => {
                    if (event.key === 'ArrowDown') {
                        event.preventDefault();
                        setIsOpen(true);
                        requestAnimationFrame(() => focusOption('first'));
                    }
                }}
            >
                <span className="picker-menu-value">
                    <span className="picker-menu-label">{label}</span>
                    <span className="picker-menu-selected">{activeOption?.label ?? value}</span>
                </span>
                <ChevronDown size={13} className={isOpen ? 'is-rotated' : ''} />
            </button>

            {isOpen && createPortal(
                <div
                    ref={menuRef}
                    className={`picker-menu-options menu-scroll-container ${isScrollable ? 'has-scroll-hint' : ''}`}
                    role="menu"
                    style={{
                        left: position?.left ?? 0,
                        top: position?.top ?? 0,
                        visibility: position ? 'visible' : 'hidden'
                    }}
                    onKeyDown={(event) => {
                        if (event.key === 'ArrowDown') {
                            event.preventDefault();
                            focusOption(1);
                        }
                        if (event.key === 'ArrowUp') {
                            event.preventDefault();
                            focusOption(-1);
                        }
                        if (event.key === 'Home') {
                            event.preventDefault();
                            focusOption('first');
                        }
                        if (event.key === 'End') {
                            event.preventDefault();
                            focusOption('last');
                        }
                    }}
                >
                    {isScrollable && <MenuScrollHint canScrollDown={canScrollDown} />}
                    {options.map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            role="menuitemradio"
                            aria-checked={option.value === value}
                            className={`picker-menu-option ${option.value === value ? 'is-selected' : ''}`}
                            onClick={() => {
                                onChange(option.value);
                                setIsOpen(false);
                                triggerRef.current?.focus();
                            }}
                        >
                            <span>{option.label}</span>
                            {option.value === value && <Check size={13} />}
                        </button>
                    ))}
                </div>,
                document.body
            )}
        </div>
    );
}
