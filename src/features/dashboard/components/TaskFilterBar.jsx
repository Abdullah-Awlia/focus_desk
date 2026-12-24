import React, { useState } from 'react';
import {
    ChevronDown,
    RotateCcw,
    Filter
} from 'lucide-react';
import PickerMenu from '../../../components/shared/PickerMenu';
import SearchField from '../../../components/shared/SearchField';
import { ALL_ROUTINE_CATEGORIES_FILTER } from '../taskModel';

export default function TaskFilterBar({
    searchQuery,
    setSearchQuery,
    filterSubject,
    setFilterSubject,
    filterNature,
    setFilterNature,
    filterPriority,
    setFilterPriority,
    filterRoutineCategory,
    setFilterRoutineCategory,
    filterDate,
    setFilterDate,
    sortBy,
    setSortBy,
    uniSubjects,
    uniNatures,
    uniPriorities,
    routineCategories,
    dateOptions,
    sortOptions,
    hasActiveFilters,
    onResetFilters,
    searchInputRef,
    filteredTaskCount,
    totalTaskCount
}) {
    const [isExpanded, setIsExpanded] = useState(false);
    const activeFilterCount = [
        Boolean(searchQuery && searchQuery.trim()),
        filterSubject !== 'All Subjects',
        filterNature !== 'All',
        filterPriority !== 'All Priorities',
        filterRoutineCategory !== ALL_ROUTINE_CATEGORIES_FILTER,
        filterDate !== 'all_dates',
        sortBy !== 'deadline_asc'
    ].filter(Boolean).length;

    return (
        <div className="uni-filter-collapse-shell">
            <div className="uni-filter-toolbar-top">
                <SearchField
                    ref={searchInputRef}
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder="Search tasks…"
                    ariaLabel="Search tasks"
                    searchLabel="Task search"
                    clearLabel="Clear task search"
                    shortcutHint="/"
                    ariaKeyshortcuts="/"
                    statusText={searchQuery.trim()
                        ? `${filteredTaskCount}/${totalTaskCount}`
                        : ''}
                    className="dashboard-search-field"
                />
                <button
                    type="button"
                    className={`collapsible-filter-trigger all-filters-toggle-btn ${isExpanded || activeFilterCount > 0 ? 'is-active has-selection' : ''}`}
                    aria-expanded={isExpanded}
                    onClick={() => {
                        setIsExpanded((prev) => !prev);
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

                {(hasActiveFilters ||
                    filterRoutineCategory !== ALL_ROUTINE_CATEGORIES_FILTER ||
                    sortBy !== 'deadline_asc') && (
                    <button
                        type="button"
                        className="collapsible-filter-trigger clear-filters-btn"
                        onClick={() => {
                            onResetFilters();
                        }}
                    >
                        <RotateCcw size={12} />
                        <span>Reset Filters</span>
                    </button>
                )}
            </div>

            {isExpanded && (
                <div className="uni-filter-row animate-soft-reveal">
                    <PickerMenu
                        className="filter-picker"
                        label="Subject"
                        value={filterSubject}
                        options={['All Subjects', ...uniSubjects].map((subject) => ({
                            value: subject,
                            label: subject
                        }))}
                        onChange={setFilterSubject}
                    />
                    <PickerMenu
                        className="filter-picker"
                        label="Task type"
                        value={filterNature}
                        options={[
                            { value: 'All', label: 'All Types' },
                            ...uniNatures.map((nature) => ({
                                value: nature.value,
                                label: nature.label
                            }))
                        ]}
                        onChange={setFilterNature}
                    />
                    <PickerMenu
                        className="filter-picker"
                        label="Priority"
                        value={filterPriority}
                        options={[
                            { value: 'All Priorities', label: 'All Priorities' },
                            ...uniPriorities.map((priority) => ({
                                value: priority.value,
                                label: priority.label
                            }))
                        ]}
                        onChange={setFilterPriority}
                    />
                    <PickerMenu
                        className="filter-picker"
                        label="Daily category"
                        value={filterRoutineCategory}
                        options={[
                            { value: ALL_ROUTINE_CATEGORIES_FILTER, label: 'All Categories' },
                            ...routineCategories.map((category) => ({
                                value: category,
                                label: category
                            }))
                        ]}
                        onChange={setFilterRoutineCategory}
                    />
                    <PickerMenu
                        className="filter-picker"
                        label="Due date"
                        value={filterDate}
                        options={dateOptions.map((option) => ({
                            value: option.value,
                            label: option.label
                        }))}
                        onChange={setFilterDate}
                    />
                    <PickerMenu
                        className="filter-picker"
                        label="Sort"
                        value={sortBy}
                        options={sortOptions.map((option) => ({
                            value: option.value,
                            label: option.label
                        }))}
                        onChange={setSortBy}
                    />
                </div>
            )}
        </div>
    );
}