import React, { useState, useRef, useEffect } from 'react';
import {
    Search,
    X,
    BookOpen,
    Tag,
    Flag,
    Calendar,
    ArrowUpDown,
    ChevronDown,
    RotateCcw,
    Filter
} from 'lucide-react';

export default function TaskFilterBar({
    searchQuery,
    setSearchQuery,
    filterSubject,
    setFilterSubject,
    filterNature,
    setFilterNature,
    filterPriority,
    setFilterPriority,
    filterDate,
    setFilterDate,
    sortBy,
    setSortBy,
    uniSubjects,
    uniNatures,
    uniPriorities,
    dateOptions,
    sortOptions,
    subjectColorMap,
    shortSubjectLabel,
    hasActiveFilters,
    onResetFilters
}) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [openMenu, setOpenMenu] = useState(null);
    const filterShellRef = useRef(null);

    useEffect(() => {
        if (!openMenu) return;

        const handleOutsideOrEscape = (e) => {
            if (e.type === 'keydown' && e.key === 'Escape') {
                setOpenMenu(null);
                return;
            }
            if (
                e.type === 'mousedown' &&
                filterShellRef.current &&
                !filterShellRef.current.contains(e.target)
            ) {
                setOpenMenu(null);
            }
        };

        document.addEventListener('mousedown', handleOutsideOrEscape);
        document.addEventListener('keydown', handleOutsideOrEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutsideOrEscape);
            document.removeEventListener('keydown', handleOutsideOrEscape);
        };
    }, [openMenu]);

    const activeFilterCount = [
        Boolean(searchQuery && searchQuery.trim()),
        filterSubject !== 'All Subjects',
        filterNature !== 'All',
        filterPriority !== 'All Priorities',
        filterDate !== 'all_dates',
        sortBy !== 'deadline_asc'
    ].filter(Boolean).length;

    const activeNatureLabel =
        filterNature === 'All'
            ? 'All Types'
            : uniNatures.find((n) => n.value === filterNature)?.label || filterNature;

    const activePriorityLabel =
        filterPriority === 'All Priorities'
            ? 'All Priorities'
            : uniPriorities.find((p) => p.value === filterPriority)?.label || filterPriority;

    const activeDateLabel =
        dateOptions.find((d) => d.value === filterDate)?.label || 'Any Date';

    const activeSortLabel =
        sortOptions.find((s) => s.value === sortBy)?.label || 'Soonest Due';

    const toggleMenu = (key) => setOpenMenu((prev) => (prev === key ? null : key));

    return (
        <div ref={filterShellRef} className="uni-filter-collapse-shell">
            <div className="uni-filter-toolbar-top">
                <button
                    type="button"
                    className={`collapsible-filter-trigger all-filters-toggle-btn ${isExpanded || activeFilterCount > 0 ? 'is-active has-selection' : ''}`}
                    aria-expanded={isExpanded}
                    onClick={() => {
                        setIsExpanded((prev) => {
                            const next = !prev;
                            if (!next) setOpenMenu(null);
                            return next;
                        });
                    }}
                >
                    <Filter size={12} />
                    <span>All Filters</span>
                    {activeFilterCount > 0 && (
                        <span className="filter-active-badge">{activeFilterCount}</span>
                    )}
                    <ChevronDown
                        size={12}
                        className={`filter-chevron ${isExpanded ? 'is-rotated' : ''}`}
                    />
                </button>

                {(hasActiveFilters || sortBy !== 'deadline_asc') && (
                    <button
                        type="button"
                        className="collapsible-filter-trigger clear-filters-btn"
                        onClick={() => {
                            onResetFilters();
                            setOpenMenu(null);
                        }}
                    >
                        <RotateCcw size={12} />
                        <span>Reset Filters</span>
                    </button>
                )}
            </div>

            {isExpanded && (
                <div className="uni-filter-row animate-soft-reveal">
                    <div className="dash-focus-search-box">
                        <Search size={13} className="dash-focus-search-icon" />
                        <input
                            type="text"
                            className="dash-focus-search-input"
                            placeholder="Search task title or subject..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            aria-label="Search tasks"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                className="dash-focus-search-clear"
                                onClick={() => setSearchQuery('')}
                                aria-label="Clear search query"
                            >
                                <X size={12} />
                            </button>
                        )}
                    </div>

                    <div className="collapsible-filter-wrapper">
                        <button
                            type="button"
                            className={`collapsible-filter-trigger ${filterSubject !== 'All Subjects' ? 'has-selection' : ''}`}
                            onClick={() => toggleMenu('subject')}
                        >
                            <BookOpen size={12} />
                            <span>{filterSubject === 'All Subjects' ? 'All Subjects' : shortSubjectLabel(filterSubject)}</span>
                            <ChevronDown size={12} />
                        </button>
                        {openMenu === 'subject' && (
                            <div
                                className="filter-dropdown-menu"
                                onMouseDown={(e) => e.stopPropagation()}
                                onClick={(e) => e.stopPropagation()}
                            >
                                {['All Subjects', ...uniSubjects].map((sub) => (
                                    <button
                                        key={sub}
                                        type="button"
                                        className={`filter-dropdown-pill ${filterSubject === sub ? 'active' : ''}`}
                                        onClick={() => {
                                            setFilterSubject(sub);
                                            setOpenMenu(null);
                                        }}
                                    >
                                        {sub !== 'All Subjects' && (
                                            <span
                                                className="cal-task-dot"
                                                style={{ backgroundColor: subjectColorMap?.get(sub) }}
                                            />
                                        )}
                                        <span>{sub}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="collapsible-filter-wrapper">
                        <button
                            type="button"
                            className={`collapsible-filter-trigger ${filterNature !== 'All' ? 'has-selection' : ''}`}
                            onClick={() => toggleMenu('nature')}
                        >
                            <Tag size={12} />
                            <span>{activeNatureLabel}</span>
                            <ChevronDown size={12} />
                        </button>
                        {openMenu === 'nature' && (
                            <div
                                className="filter-dropdown-menu"
                                onMouseDown={(e) => e.stopPropagation()}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <button
                                    type="button"
                                    className={`filter-dropdown-pill ${filterNature === 'All' ? 'active' : ''}`}
                                    onClick={() => {
                                        setFilterNature('All');
                                        setOpenMenu(null);
                                    }}
                                >
                                    <span>All Types</span>
                                </button>
                                {uniNatures.map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        className={`filter-dropdown-pill ${filterNature === opt.value ? 'active' : ''}`}
                                        onClick={() => {
                                            setFilterNature(opt.value);
                                            setOpenMenu(null);
                                        }}
                                    >
                                        <span>{opt.label}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="collapsible-filter-wrapper">
                        <button
                            type="button"
                            className={`collapsible-filter-trigger ${filterPriority !== 'All Priorities' ? 'has-selection' : ''}`}
                            onClick={() => toggleMenu('priority')}
                        >
                            <Flag size={12} />
                            <span>{activePriorityLabel}</span>
                            <ChevronDown size={12} />
                        </button>
                        {openMenu === 'priority' && (
                            <div
                                className="filter-dropdown-menu"
                                onMouseDown={(e) => e.stopPropagation()}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <button
                                    type="button"
                                    className={`filter-dropdown-pill ${filterPriority === 'All Priorities' ? 'active' : ''}`}
                                    onClick={() => {
                                        setFilterPriority('All Priorities');
                                        setOpenMenu(null);
                                    }}
                                >
                                    <span>All Priorities</span>
                                </button>
                                {uniPriorities.map((prio) => (
                                    <button
                                        key={prio.value}
                                        type="button"
                                        className={`filter-dropdown-pill ${filterPriority === prio.value ? 'active' : ''}`}
                                        onClick={() => {
                                            setFilterPriority(prio.value);
                                            setOpenMenu(null);
                                        }}
                                    >
                                        <span>{prio.label}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="collapsible-filter-wrapper">
                        <button
                            type="button"
                            className={`collapsible-filter-trigger ${filterDate !== 'all_dates' ? 'has-selection' : ''}`}
                            onClick={() => toggleMenu('date')}
                        >
                            <Calendar size={12} />
                            <span>{activeDateLabel}</span>
                            <ChevronDown size={12} />
                        </button>
                        {openMenu === 'date' && (
                            <div
                                className="filter-dropdown-menu"
                                onMouseDown={(e) => e.stopPropagation()}
                                onClick={(e) => e.stopPropagation()}
                            >
                                {dateOptions.map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        className={`filter-dropdown-pill ${filterDate === opt.value ? 'active' : ''}`}
                                        onClick={() => {
                                            setFilterDate(opt.value);
                                            setOpenMenu(null);
                                        }}
                                    >
                                        <span>{opt.label}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="collapsible-filter-wrapper">
                        <button
                            type="button"
                            className={`collapsible-filter-trigger ${sortBy !== 'deadline_asc' ? 'has-selection' : ''}`}
                            onClick={() => toggleMenu('sort')}
                        >
                            <ArrowUpDown size={12} />
                            <span>{activeSortLabel}</span>
                            <ChevronDown size={12} />
                        </button>
                        {openMenu === 'sort' && (
                            <div
                                className="filter-dropdown-menu"
                                onMouseDown={(e) => e.stopPropagation()}
                                onClick={(e) => e.stopPropagation()}
                            >
                                {sortOptions.map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        className={`filter-dropdown-pill ${sortBy === opt.value ? 'active' : ''}`}
                                        onClick={() => {
                                            setSortBy(opt.value);
                                            setOpenMenu(null);
                                        }}
                                    >
                                        <span>{opt.label}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}