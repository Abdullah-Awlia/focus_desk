import React, { forwardRef } from 'react';
import { Search, X } from 'lucide-react';
import './SearchField.css';

const SearchField = forwardRef(({
    value,
    onChange,
    placeholder,
    ariaLabel,
    searchLabel,
    clearLabel = 'Clear search',
    shortcutHint,
    ariaKeyshortcuts,
    statusText,
    className = ''
}, ref) => {
    const handleKeyDown = (event) => {
        if (event.key === 'Escape' && value) {
            event.preventDefault();
            onChange('');
        }
    };

    return (
        <div
            className={`search-field ${className}`}
            role="search"
            aria-label={searchLabel}
        >
            <Search size={14} className="search-field__icon" aria-hidden="true" />
            <input
                ref={ref}
                type="search"
                className="search-field__input"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                aria-label={ariaLabel}
                aria-keyshortcuts={ariaKeyshortcuts}
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="search"
            />
            {statusText ? (
                <span className="search-field__status" aria-live="polite" aria-atomic="true">
                    {statusText}
                </span>
            ) : !value && shortcutHint ? (
                <kbd className="search-field__shortcut" aria-hidden="true">
                    {shortcutHint}
                </kbd>
            ) : null}
            {value && (
                <button
                    type="button"
                    className="search-field__clear"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => onChange('')}
                    aria-label={clearLabel}
                    title={clearLabel}
                >
                    <X size={14} aria-hidden="true" />
                </button>
            )}
        </div>
    );
});

SearchField.displayName = 'SearchField';

export default SearchField;
