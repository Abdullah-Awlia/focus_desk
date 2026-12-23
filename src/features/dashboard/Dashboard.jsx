import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
    Plus,
    GraduationCap,
    X,
    RotateCcw,
    PanelRightOpen
} from 'lucide-react';
import GoogleTasksManager from './components/GoogleTasksManager';
import DashboardStickyNote from './components/DashboardStickyNote';
import QuickTaskCreateBar from './components/QuickTaskCreateBar';
import TaskFilterBar from './components/TaskFilterBar';
import TaxonomyManagerDrawer from './components/TaxonomyManagerDrawer';
import GettingStartedCard from './components/GettingStartedCard';
import './Dashboard.css';
import UniversitySubjectGroupedView from './components/UniversitySubjectGroupedView';
import UniversityCardsView from './components/UniversityCardsView';
import UniversityHorizonView from './components/UniversityHorizonView';
import {
    DEFAULT_NATURE_OPTIONS,
    DEFAULT_PRIORITY_OPTIONS,
    DEFAULT_ROUTINE_CATEGORIES,
    DEADLINE_FILTER_OPTIONS,
    SORT_OPTIONS,
    getDaysLeftFromDeadline,
    formatDaysLeftReminder,
    computeDynamicPriority,
    getPriorityRank,
    matchesDaysFilter,
    applyUniversityTaskDraft
} from './taskModel';
import { formatDisplayDate, toStartOfDay, toIsoDayKey, getWeekDaysList } from '../../utils/dates';
import { DEFAULT_SUBJECTS, getSubjectColor, shortSubjectLabel } from '../../utils/subjects';
import { readArray, writeJson, readString, writeString } from '../../utils/focusStorage';
import { getQuietPriorityTone, capitalize } from '../../utils/text';

const readInitialDashView = () => {
    const saved = readString('focusdesk_dash_view_mode', 'subject_grouped');
    return ['subject_grouped', 'cards', 'horizon_split'].includes(saved)
        ? saved
        : 'subject_grouped';
};

export default function Dashboard({
    tasks,
    setTasks,
    routineTasks,
    setRoutineTasks,
    onMarkDone,
    onUpdateUniversityTask,
    universityFocusSignal = 0,
    routineFocusSignal = 0,
    triggerDeleteConfirmation,
    onDragStart,
    onDragEnd,
    isDoneBasketOpen = false,
    dashViewMode: controlledDashViewMode,
    setDashViewMode: controlledSetDashViewMode,
    isTaxonomyDrawerOpen: controlledTaxonomyOpen,
    setIsTaxonomyDrawerOpen: controlledSetTaxonomyOpen,
    dockWeekOffset = 0,
    dockAppliedFilter = null,
    setDockAppliedFilter,
    hasExistingData = tasks.length > 0 || routineTasks.length > 0,
    onOpenSettings,
    onOpenReminders,
    onOpenNotes
}) {
    const [uniSubjects, setUniSubjects] = useState(() => readArray('focusdesk_uni_subjects', DEFAULT_SUBJECTS));
    const [uniNatures, setUniNatures] = useState(() => readArray('focusdesk_uni_natures', DEFAULT_NATURE_OPTIONS));
    const [uniPriorities, setUniPriorities] = useState(() => {
        const parsed = readArray('focusdesk_uni_priorities', DEFAULT_PRIORITY_OPTIONS);
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PRIORITY_OPTIONS;
    });
    const [routineCategories, setRoutineCategories] = useState(() =>
        readArray('focusdesk_routine_categories', DEFAULT_ROUTINE_CATEGORIES)
    );

    const [isRoutineCollapsed, setIsRoutineCollapsed] = useState(() => {
        return readString('focusdesk_routine_collapsed') === 'true';
    });
    const showRoutineButtonRef = useRef(null);
    const hideRoutineButtonRef = useRef(null);
    const routineToggleFocusRef = useRef(null);

    const [localDashViewMode, setLocalDashViewMode] = useState(readInitialDashView);
    const dashViewMode = controlledDashViewMode || localDashViewMode;
    const setDashViewMode = controlledSetDashViewMode || setLocalDashViewMode;

    const [localTaxonomyOpen, setLocalTaxonomyOpen] = useState(false);
    const isTaxonomyDrawerOpen =
        typeof controlledTaxonomyOpen === 'boolean' ? controlledTaxonomyOpen : localTaxonomyOpen;
    const setIsTaxonomyDrawerOpen = controlledSetTaxonomyOpen || setLocalTaxonomyOpen;

    const [revealedTaskIds, setRevealedTaskIds] = useState([]);
    const [hasTasksScrollbar, setHasTasksScrollbar] = useState(false);

    const [searchQuery, setSearchQuery] = useState('');
    const [filterNature, setFilterNature] = useState('All');
    const [filterSubject, setFilterSubject] = useState('All Subjects');
    const [filterPriority, setFilterPriority] = useState('All Priorities');
    const [filterDate, setFilterDate] = useState('all_dates');
    const [sortBy, setSortBy] = useState('deadline_asc');

    const [todayStr, setTodayStr] = useState(() => formatDisplayDate(new Date()));

    const [quickTitle, setQuickTitle] = useState('');
    const [quickSubject, setQuickSubject] = useState(() => readArray('focusdesk_uni_subjects', DEFAULT_SUBJECTS)[0] || 'General');
    const [quickBadge, setQuickBadge] = useState(() => readArray('focusdesk_uni_natures', DEFAULT_NATURE_OPTIONS)[0]?.value || 'assignment');
    const [quickDeadline, setQuickDeadline] = useState(() => formatDisplayDate(new Date()));
    const [quickPriority, setQuickPriority] = useState(() =>
        computeDynamicPriority({ date: formatDisplayDate(new Date()) }, DEFAULT_PRIORITY_OPTIONS)
    );
    const [quickPriorityManual, setQuickPriorityManual] = useState(false);

    const [editingUniTaskId, setEditingUniTaskId] = useState(null);
    const [editUniDraft, setEditUniDraft] = useState({
        title: '',
        subject: '',
        badge: '',
        priority: 'medium',
        priorityLocked: false,
        date: ''
    });

    const googleTasksRef = useRef(null);
    const quickInputRef = useRef(null);
    const editUniTitleRef = useRef(null);
    const searchInputRef = useRef(null);
    const tasksScrollRef = useRef(null);

    const clearDockFilter = useCallback(() => {
        if (typeof setDockAppliedFilter === 'function') {
            setDockAppliedFilter(null);
        }
    }, [setDockAppliedFilter]);

    useEffect(() => {
        const tickDay = () => {
            const nextToday = formatDisplayDate(new Date());
            setTodayStr((prev) => (prev === nextToday ? prev : nextToday));
        };
        const interval = setInterval(tickDay, 60000);
        window.addEventListener('focus', tickDay);
        return () => {
            clearInterval(interval);
            window.removeEventListener('focus', tickDay);
        };
    }, []);

    useEffect(() => {
        writeString('focusdesk_dash_view_mode', dashViewMode);
    }, [dashViewMode]);

    useEffect(() => {
        writeString('focusdesk_routine_collapsed', String(isRoutineCollapsed));
    }, [isRoutineCollapsed]);

    useEffect(() => {
        if (routineToggleFocusRef.current === (isRoutineCollapsed ? 'show' : 'hide')) {
            const buttonRef = isRoutineCollapsed ? showRoutineButtonRef : hideRoutineButtonRef;
            buttonRef.current?.focus();
            routineToggleFocusRef.current = null;
        }
    }, [isRoutineCollapsed]);

    const hideRoutineWorkspace = () => {
        routineToggleFocusRef.current = 'show';
        setIsRoutineCollapsed(true);
    };

    useEffect(() => {
        const handleShortcuts = (e) => {
            if (isDoneBasketOpen) return;
            const activeEl = document.activeElement;
            const tag = activeEl?.tagName?.toLowerCase();
            const isTypingField =
                tag === 'input' ||
                tag === 'textarea' ||
                tag === 'select' ||
                activeEl?.isContentEditable;

            if (isTypingField) return;

            if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'd') {
                e.preventDefault();
                setIsRoutineCollapsed((prev) => {
                    routineToggleFocusRef.current = prev ? 'hide' : 'show';
                    return !prev;
                });
                return;
            }

            if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'n') {
                e.preventDefault();
                quickInputRef.current?.focus();
                return;
            }

            if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key === '/') {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
        };

        window.addEventListener('keydown', handleShortcuts);
        return () => window.removeEventListener('keydown', handleShortcuts);
    }, [isDoneBasketOpen]);

    useEffect(() => {
        if (routineFocusSignal > 0) setIsRoutineCollapsed(false);
    }, [routineFocusSignal]);

    useEffect(() => {
        if (!isRoutineCollapsed && routineFocusSignal > 0) {
            googleTasksRef.current?.focusInput();
        }
    }, [routineFocusSignal, isRoutineCollapsed]);

    useEffect(() => {
        if (universityFocusSignal > 0) quickInputRef.current?.focus();
    }, [universityFocusSignal]);

    useEffect(() => {
        writeJson('focusdesk_uni_subjects', uniSubjects);
        if (filterSubject !== 'All Subjects' && !uniSubjects.includes(filterSubject)) {
            setFilterSubject('All Subjects');
        }
        if (!uniSubjects.includes(quickSubject)) {
            setQuickSubject(uniSubjects[0] || 'General');
        }
    }, [uniSubjects, filterSubject, quickSubject]);

    useEffect(() => {
        writeJson('focusdesk_uni_natures', uniNatures);
        if (filterNature !== 'All' && !uniNatures.some((n) => n.value === filterNature)) {
            setFilterNature('All');
        }
        if (!uniNatures.some((n) => n.value === quickBadge)) {
            setQuickBadge(uniNatures[0]?.value || 'assignment');
        }
    }, [uniNatures, filterNature, quickBadge]);

    useEffect(() => {
        writeJson('focusdesk_uni_priorities', uniPriorities);
        if (filterPriority !== 'All Priorities' && !uniPriorities.some((p) => p.value === filterPriority)) {
            setFilterPriority('All Priorities');
        }
    }, [uniPriorities, filterPriority]);

    useEffect(() => {
        if (!quickPriorityManual) {
            setQuickPriority(computeDynamicPriority({ date: quickDeadline }, uniPriorities));
        }
    }, [quickDeadline, quickPriorityManual, uniPriorities]);

    useEffect(() => {
        writeJson('focusdesk_routine_categories', routineCategories);
    }, [routineCategories]);

    const persistTasks = useCallback((updatedOrFn) => {
        setTasks((prev) => {
            const next = typeof updatedOrFn === 'function' ? updatedOrFn(prev) : updatedOrFn;
            return next;
        });
    }, [setTasks]);

    const natureMap = useMemo(() => {
        const map = new Map();
        uniNatures.forEach((n) => map.set(n.value, n));
        return map;
    }, [uniNatures]);

    const priorityMap = useMemo(() => {
        const map = new Map();
        uniPriorities.forEach((p) => map.set(p.value, p));
        return map;
    }, [uniPriorities]);

    const subjectColorMap = useMemo(() => {
        const map = new Map();
        uniSubjects.forEach((sub) => map.set(sub, getSubjectColor(sub, uniSubjects)));
        return map;
    }, [uniSubjects]);

    const enrichedTasks = useMemo(() => {
        const todayDay = toStartOfDay(new Date());
        return tasks.map((task) => {
            const dueDay = toStartOfDay(task.date);
            const dueIsoKey = toIsoDayKey(dueDay);
            const daysLeft = getDaysLeftFromDeadline(task.date, todayDay);
            const effectivePriority = computeDynamicPriority(task, uniPriorities, todayDay);
            const priorityRank = getPriorityRank(effectivePriority, uniPriorities);
            return {
                ...task,
                dueIsoKey,
                daysLeft,
                reminderText: formatDaysLeftReminder(daysLeft),
                effectivePriority,
                priorityRank
            };
        });
    }, [tasks, uniPriorities, todayStr]);

    const appliedWeekIsoSet = useMemo(() => {
        if (!dockAppliedFilter) return null;
        const todayDay = toStartOfDay(new Date());
        const weekOffset = typeof dockAppliedFilter.weekOffset === 'number'
            ? dockAppliedFilter.weekOffset
            : dockWeekOffset;
        const weekDays = getWeekDaysList(weekOffset, todayDay);
        if (dockAppliedFilter.dayIso) {
            return new Set([dockAppliedFilter.dayIso]);
        }
        return new Set(weekDays.map((d) => d.isoKey));
    }, [dockAppliedFilter, dockWeekOffset, todayStr]);

    const { urgentReminderCount, overdueCount } = useMemo(() => {
        let soon = 0;
        let overdue = 0;
        for (let i = 0; i < enrichedTasks.length; i++) {
            const d = enrichedTasks[i].daysLeft;
            if (d !== null && d !== undefined) {
                if (d < 0) overdue += 1;
                if (d <= 2) soon += 1;
            }
        }
        return { urgentReminderCount: soon, overdueCount: overdue };
    }, [enrichedTasks]);

    const hasActiveFilters =
        Boolean(searchQuery.trim()) ||
        filterSubject !== 'All Subjects' ||
        filterNature !== 'All' ||
        filterPriority !== 'All Priorities' ||
        filterDate !== 'all_dates' ||
        Boolean(dockAppliedFilter);

    const filteredAndSortedTasks = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        const filtered = enrichedTasks.filter((task) => {
            if (appliedWeekIsoSet && !appliedWeekIsoSet.has(task.dueIsoKey)) return false;
            if (filterNature !== 'All' && task.badge !== filterNature) return false;
            if (filterSubject !== 'All Subjects' && task.subject !== filterSubject) return false;
            if (filterPriority !== 'All Priorities' && task.effectivePriority !== filterPriority) return false;
            if (!matchesDaysFilter(task.daysLeft, filterDate)) return false;

            if (q) {
                const hay = `${task.title || ''} ${task.subject || ''} ${task.badge || ''}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        filtered.sort((a, b) => {
            const aDays = a.daysLeft ?? Number.POSITIVE_INFINITY;
            const bDays = b.daysLeft ?? Number.POSITIVE_INFINITY;

            if (sortBy === 'deadline_asc') {
                if (aDays !== bDays) return aDays - bDays;
                return b.priorityRank - a.priorityRank;
            }
            if (sortBy === 'deadline_desc') {
                if (aDays === Number.POSITIVE_INFINITY && bDays === Number.POSITIVE_INFINITY) return 0;
                if (aDays === Number.POSITIVE_INFINITY) return 1;
                if (bDays === Number.POSITIVE_INFINITY) return -1;
                if (aDays !== bDays) return bDays - aDays;
                return b.priorityRank - a.priorityRank;
            }
            if (sortBy === 'priority_desc') {
                if (a.priorityRank !== b.priorityRank) return b.priorityRank - a.priorityRank;
                return aDays - bDays;
            }
            if (sortBy === 'priority_asc') {
                if (a.priorityRank !== b.priorityRank) return a.priorityRank - b.priorityRank;
                return aDays - bDays;
            }
            return 0;
        });

        return filtered;
    }, [enrichedTasks, appliedWeekIsoSet, searchQuery, filterNature, filterSubject, filterPriority, filterDate, sortBy]);

    const subjectGroups = useMemo(() => {
        const subjectsToRender =
            filterSubject !== 'All Subjects'
                ? uniSubjects.filter((s) => s === filterSubject)
                : uniSubjects;

        const tasksBySubject = new Map();
        subjectsToRender.forEach((s) => tasksBySubject.set(s, []));
        filteredAndSortedTasks.forEach((t) => {
            if (tasksBySubject.has(t.subject)) {
                tasksBySubject.get(t.subject).push(t);
            }
        });

        const groups = subjectsToRender
            .map((subjectName, originalIndex) => {
                const subjectTasks = tasksBySubject.get(subjectName) || [];

                let nearestTask = null;
                let minDays = Number.POSITIVE_INFINITY;
                let maxDays = Number.NEGATIVE_INFINITY;
                let maxPrio = Number.NEGATIVE_INFINITY;
                let minPrio = Number.POSITIVE_INFINITY;

                for (let i = 0; i < subjectTasks.length; i++) {
                    const t = subjectTasks[i];
                    const d = t.daysLeft ?? Number.POSITIVE_INFINITY;
                    const p = t.priorityRank;

                    if (d < minDays) minDays = d;
                    if (d !== Number.POSITIVE_INFINITY && d > maxDays) maxDays = d;
                    if (p > maxPrio) maxPrio = p;
                    if (p < minPrio) minPrio = p;

                    if (!nearestTask) {
                        nearestTask = t;
                    } else {
                        const nDays = nearestTask.daysLeft ?? Number.POSITIVE_INFINITY;
                        if (d < nDays || (d === nDays && p > nearestTask.priorityRank)) {
                            nearestTask = t;
                        }
                    }
                }

                return {
                    subject: subjectName,
                    color: subjectColorMap.get(subjectName) || getSubjectColor(subjectName, uniSubjects),
                    tasks: subjectTasks,
                    nearestTask,
                    minDays,
                    maxDays,
                    maxPrio,
                    minPrio,
                    originalIndex
                };
            })
            .filter((g) => !appliedWeekIsoSet || g.tasks.length > 0);

        groups.sort((a, b) => {
            const aEmpty = a.tasks.length === 0;
            const bEmpty = b.tasks.length === 0;
            if (aEmpty !== bEmpty) return aEmpty ? 1 : -1;
            if (aEmpty && bEmpty) return a.originalIndex - b.originalIndex;

            if (sortBy === 'deadline_asc') {
                if (a.minDays !== b.minDays) return a.minDays - b.minDays;
                if (a.maxPrio !== b.maxPrio) return b.maxPrio - a.maxPrio;
            } else if (sortBy === 'deadline_desc') {
                if (a.maxDays !== b.maxDays) return b.maxDays - a.maxDays;
                if (a.maxPrio !== b.maxPrio) return b.maxPrio - a.maxPrio;
            } else if (sortBy === 'priority_desc') {
                if (a.maxPrio !== b.maxPrio) return b.maxPrio - a.maxPrio;
                if (a.minDays !== b.minDays) return a.minDays - b.minDays;
            } else if (sortBy === 'priority_asc') {
                if (a.minPrio !== b.minPrio) return a.minPrio - b.minPrio;
                if (a.minDays !== b.minDays) return a.minDays - b.minDays;
            }

            return a.originalIndex - b.originalIndex;
        });

        return groups;
    }, [uniSubjects, subjectColorMap, filterSubject, filteredAndSortedTasks, sortBy, appliedWeekIsoSet]);

    const toggleRevealTaskTitle = useCallback((taskId) => {
        setRevealedTaskIds((prev) =>
            prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
        );
    }, []);

    const measureScrollbar = useCallback(() => {
        const el = tasksScrollRef.current;
        if (!el) {
            setHasTasksScrollbar(false);
            return;
        }
        const next = el.scrollHeight > el.clientHeight + 2;
        setHasTasksScrollbar((prev) => (prev === next ? prev : next));
    }, []);

    useEffect(() => {
        const rafId = requestAnimationFrame(measureScrollbar);
        const timerId = setTimeout(measureScrollbar, 180);
        window.addEventListener('resize', measureScrollbar);

        let resizeObserver;
        if (typeof ResizeObserver !== 'undefined' && tasksScrollRef.current) {
            resizeObserver = new ResizeObserver(measureScrollbar);
            resizeObserver.observe(tasksScrollRef.current);
        }

        return () => {
            cancelAnimationFrame(rafId);
            clearTimeout(timerId);
            window.removeEventListener('resize', measureScrollbar);
            if (resizeObserver) resizeObserver.disconnect();
        };
    }, [
        measureScrollbar,
        filteredAndSortedTasks.length,
        subjectGroups.length,
        revealedTaskIds.length,
        dashViewMode,
        isRoutineCollapsed,
        isTaxonomyDrawerOpen,
        hasActiveFilters
    ]);

    const groupedColumns = useMemo(() => {
        const colCount = 3;
        const perColTarget = 2;
        const buckets = Array.from({ length: colCount }, () => []);

        subjectGroups.forEach((group, idx) => {
            if (idx < colCount * perColTarget) {
                const targetCol = Math.floor(idx / perColTarget);
                buckets[targetCol].push(group);
            } else {
                buckets[idx % colCount].push(group);
            }
        });

        return buckets;
    }, [subjectGroups]);

    const handleResetAllFilters = useCallback(() => {
        setSearchQuery('');
        setFilterSubject('All Subjects');
        setFilterNature('All');
        setFilterPriority('All Priorities');
        setFilterDate('all_dates');
        setSortBy('deadline_asc');
        clearDockFilter();
    }, [clearDockFilter]);

    const handleQuickCreateUniTask = useCallback(() => {
        if (!quickTitle.trim()) return;

        const deadlineFormatted = formatDisplayDate(quickDeadline);
        const resolvedPriority = quickPriorityManual
            ? quickPriority
            : computeDynamicPriority({ date: deadlineFormatted }, uniPriorities);

        const newTask = {
            id: Date.now(),
            subject: quickSubject,
            title: quickTitle.trim(),
            badge: quickBadge,
            priority: resolvedPriority || 'medium',
            priorityLocked: quickPriorityManual,
            date: deadlineFormatted
        };

        persistTasks((prev) => [newTask, ...prev]);
        setQuickTitle('');
        setQuickPriorityManual(false);
    }, [quickTitle, quickDeadline, quickPriorityManual, quickPriority, uniPriorities, quickSubject, quickBadge, persistTasks]);

    const handleStartUniInlineEdit = useCallback((task) => {
        setEditingUniTaskId(task.id);
        setRevealedTaskIds((prev) => (prev.includes(task.id) ? prev : [...prev, task.id]));
        setEditUniDraft({
            title: task.title || '',
            subject: task.subject || uniSubjects[0] || 'General',
            badge: task.badge || uniNatures[0]?.value || 'assignment',
            priority: task.effectivePriority || task.priority || 'medium',
            priorityLocked: Boolean(task.priorityLocked),
            date: toIsoDayKey(toStartOfDay(task.date)) || toIsoDayKey(new Date())
        });
    }, [uniSubjects, uniNatures]);

    const handleCancelUniInlineEdit = useCallback(() => {
        setEditingUniTaskId(null);
        setEditUniDraft({
            title: '',
            subject: '',
            badge: '',
            priority: 'medium',
            priorityLocked: false,
            date: ''
        });
    }, []);

    const handleSaveUniInlineEdit = (taskId) => {
        const trimmedTitle = editUniDraft.title.trim();
        if (!trimmedTitle) return;

        if (onUpdateUniversityTask) {
            onUpdateUniversityTask(taskId, editUniDraft);
        } else {
            persistTasks((prev) => prev.map((task) =>
                task.id === taskId
                    ? applyUniversityTaskDraft(task, editUniDraft, uniPriorities)
                    : task
            ));
        }
        setEditingUniTaskId(null);
    };

    const handleDuplicateTask = useCallback((task) => {
        const cloned = {
            ...task,
            id: Date.now(),
            title: `${task.title} (Copy)`,
            priority: task.priority || 'medium',
            priorityLocked: Boolean(task.priorityLocked),
            date: task.date || formatDisplayDate(new Date())
        };
        persistTasks((prev) => [cloned, ...prev]);
    }, [persistTasks]);

    const handleDeleteTask = useCallback((id) => {
        const taskToDelete = tasks.find((task) => task.id === id);
        const taskTitle = taskToDelete ? taskToDelete.title : 'this task';

        triggerDeleteConfirmation(
            'Delete Task',
            `Delete "${taskTitle}"?`,
            () => {
                persistTasks((prev) => prev.filter((task) => task.id !== id));
            }
        );
    }, [tasks, triggerDeleteConfirmation, persistTasks]);

    const isGroupedView = dashViewMode === 'subject_grouped';

    const appliedFilterLabel = useMemo(() => {
        if (!dockAppliedFilter) return null;
        const weekTag = dockAppliedFilter.weekOffset === 1 ? 'Next Week' : 'This Week';
        if (dockAppliedFilter.dayIso) {
            const d = toStartOfDay(dockAppliedFilter.dayIso);
            const dayStr = d ? formatDisplayDate(d) : dockAppliedFilter.dayIso;
            return `${weekTag} · ${dayStr}`;
        }
        return `${weekTag} (7 Days)`;
    }, [dockAppliedFilter]);

    return (
        <div className={`dashboard-container animate-fade has-bottom-dock ${isDoneBasketOpen ? 'is-basket-dimmed' : ''}`}>
            <div className={`dashboard-split-30-right ${isRoutineCollapsed ? 'is-routine-collapsed' : ''}`}>
                <section className="card tasks-overview-card">
                    <div className="card-header">
                        <h2>
                            <GraduationCap size={16} />
                            <span>University Tasks</span>
                        </h2>

                        <div className="card-header-right-group">
                            <div className="dash-focus-segmented" role="group" aria-label="Task view mode">
                                <button
                                    type="button"
                                    className={`dash-focus-seg-btn ${dashViewMode === 'subject_grouped' ? 'active' : ''}`}
                                    onClick={() => setDashViewMode('subject_grouped')}
                                >
                                    <span>By Subject</span>
                                </button>
                                <button
                                    type="button"
                                    className={`dash-focus-seg-btn ${dashViewMode === 'cards' ? 'active' : ''}`}
                                    onClick={() => setDashViewMode('cards')}
                                >
                                    <span>Cards</span>
                                </button>
                                <button
                                    type="button"
                                    className={`dash-focus-seg-btn ${dashViewMode === 'horizon_split' ? 'active' : ''}`}
                                    onClick={() => setDashViewMode('horizon_split')}
                                >
                                    <span>Today / Tomorrow / Next 14 Days</span>
                                </button>
                            </div>

                            {isRoutineCollapsed && (
                                <button
                                    ref={showRoutineButtonRef}
                                    type="button"
                                    className="routine-toggle-btn expand-daily-task-btn"
                                    onClick={() => {
                                        routineToggleFocusRef.current = 'hide';
                                        setIsRoutineCollapsed(false);
                                    }}
                                    aria-expanded="false"
                                    aria-keyshortcuts="Alt+D"
                                    aria-controls="dashboard-notes-and-daily-tasks"
                                    title="Show Notes and Daily Tasks (Alt+D)"
                                >
                                    <PanelRightOpen size={13} />
                                    <span>Show Notes &amp; Daily Tasks</span>
                                </button>
                            )}
                        </div>
                    </div>

                    <GettingStartedCard
                        show={!hasExistingData}
                        onAddUniversityTask={() => quickInputRef.current?.focus()}
                        onAddRoutineTask={() => googleTasksRef.current?.focusInput()}
                        onManageSubjects={() => setIsTaxonomyDrawerOpen(true)}
                        onOpenSettings={onOpenSettings}
                        onOpenReminders={onOpenReminders}
                    />

                    {appliedFilterLabel && (
                        <div className="dock-active-filter-banner">
                            <span>
                                Showing tasks for <strong>{appliedFilterLabel}</strong> ({filteredAndSortedTasks.length} {filteredAndSortedTasks.length === 1 ? 'task' : 'tasks'})
                            </span>
                            <button
                                type="button"
                                className="dock-clear-filter-link"
                                onClick={clearDockFilter}
                            >
                                <X size={12} />
                                <span>Clear Dock Filter</span>
                            </button>
                        </div>
                    )}

                    {isTaxonomyDrawerOpen && (
                        <TaxonomyManagerDrawer
                            uniSubjects={uniSubjects}
                            setUniSubjects={setUniSubjects}
                            uniNatures={uniNatures}
                            setUniNatures={setUniNatures}
                            uniPriorities={uniPriorities}
                            setUniPriorities={setUniPriorities}
                            routineCategories={routineCategories}
                            setRoutineCategories={setRoutineCategories}
                            onClose={() => setIsTaxonomyDrawerOpen(false)}
                        />
                    )}

                    <QuickTaskCreateBar
                        inputRef={quickInputRef}
                        quickTitle={quickTitle}
                        setQuickTitle={setQuickTitle}
                        quickSubject={quickSubject}
                        setQuickSubject={setQuickSubject}
                        quickBadge={quickBadge}
                        setQuickBadge={setQuickBadge}
                        quickDeadline={quickDeadline}
                        setQuickDeadline={setQuickDeadline}
                        quickPriority={quickPriority}
                        setQuickPriority={setQuickPriority}
                        quickPriorityManual={quickPriorityManual}
                        setQuickPriorityManual={setQuickPriorityManual}
                        uniSubjects={uniSubjects}
                        uniNatures={uniNatures}
                        uniPriorities={uniPriorities}
                        subjectColorMap={subjectColorMap}
                        shortSubjectLabel={shortSubjectLabel}
                        computeDynamicPriority={computeDynamicPriority}
                        onCreateTask={handleQuickCreateUniTask}
                    />

                    <TaskFilterBar
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        filterSubject={filterSubject}
                        setFilterSubject={setFilterSubject}
                        filterNature={filterNature}
                        setFilterNature={setFilterNature}
                        filterPriority={filterPriority}
                        setFilterPriority={setFilterPriority}
                        filterDate={filterDate}
                        setFilterDate={setFilterDate}
                        sortBy={sortBy}
                        setSortBy={setSortBy}
                        uniSubjects={uniSubjects}
                        uniNatures={uniNatures}
                        uniPriorities={uniPriorities}
                        dateOptions={DEADLINE_FILTER_OPTIONS}
                        sortOptions={SORT_OPTIONS}
                        hasActiveFilters={hasActiveFilters}
                        onResetFilters={handleResetAllFilters}
                        searchInputRef={searchInputRef}
                        filteredTaskCount={filteredAndSortedTasks.length}
                        totalTaskCount={tasks.length}
                    />

                    <div
                        ref={tasksScrollRef}
                        className={`tasks-scroll-container ${hasTasksScrollbar ? 'has-scrollbar' : 'no-scrollbar'}`}
                    >
                        {dashViewMode === 'subject_grouped' ? (
                            <UniversitySubjectGroupedView
                                subjectGroups={subjectGroups}
                                groupedColumns={groupedColumns}
                                todayStr={todayStr}
                                natureMap={natureMap}
                                priorityMap={priorityMap}
                                subjectColorMap={subjectColorMap}
                                uniSubjects={uniSubjects}
                                uniNatures={uniNatures}
                                uniPriorities={uniPriorities}
                                revealedTaskIds={revealedTaskIds}
                                toggleRevealTaskTitle={toggleRevealTaskTitle}
                                editingUniTaskId={editingUniTaskId}
                                editUniDraft={editUniDraft}
                                setEditUniDraft={setEditUniDraft}
                                editUniTitleRef={editUniTitleRef}
                                handleStartUniInlineEdit={handleStartUniInlineEdit}
                                handleCancelUniInlineEdit={handleCancelUniInlineEdit}
                                handleSaveUniInlineEdit={handleSaveUniInlineEdit}
                                handleDuplicateTask={handleDuplicateTask}
                                handleDeleteTask={handleDeleteTask}
                                handleResetAllFilters={handleResetAllFilters}
                                onMarkDone={onMarkDone}
                                onDragStart={onDragStart}
                                onDragEnd={onDragEnd}
                                getQuietPriorityTone={getQuietPriorityTone}
                                getSubjectColor={getSubjectColor}
                                computeDynamicPriority={computeDynamicPriority}
                                capitalize={capitalize}
                            />
                        ) : dashViewMode === 'horizon_split' ? (
                            <UniversityHorizonView
                                filteredAndSortedTasks={filteredAndSortedTasks}
                                hasActiveFilters={hasActiveFilters}
                                todayStr={todayStr}
                                natureMap={natureMap}
                                priorityMap={priorityMap}
                                subjectColorMap={subjectColorMap}
                                uniSubjects={uniSubjects}
                                uniNatures={uniNatures}
                                uniPriorities={uniPriorities}
                                editingUniTaskId={editingUniTaskId}
                                editUniDraft={editUniDraft}
                                setEditUniDraft={setEditUniDraft}
                                editUniTitleRef={editUniTitleRef}
                                computeDynamicPriority={computeDynamicPriority}
                                handleStartUniInlineEdit={handleStartUniInlineEdit}
                                handleCancelUniInlineEdit={handleCancelUniInlineEdit}
                                handleSaveUniInlineEdit={handleSaveUniInlineEdit}
                                handleDuplicateTask={handleDuplicateTask}
                                handleDeleteTask={handleDeleteTask}
                                handleResetAllFilters={handleResetAllFilters}
                                onMarkDone={onMarkDone}
                                onDragStart={onDragStart}
                                onDragEnd={onDragEnd}
                                getQuietPriorityTone={getQuietPriorityTone}
                                getSubjectColor={getSubjectColor}
                                capitalize={capitalize}
                            />
                        ) : (
                            <UniversityCardsView
                                tasks={tasks}
                                filteredAndSortedTasks={filteredAndSortedTasks}
                                hasActiveFilters={hasActiveFilters}
                                todayStr={todayStr}
                                natureMap={natureMap}
                                priorityMap={priorityMap}
                                subjectColorMap={subjectColorMap}
                                uniSubjects={uniSubjects}
                                uniNatures={uniNatures}
                                uniPriorities={uniPriorities}
                                editingUniTaskId={editingUniTaskId}
                                editUniDraft={editUniDraft}
                                setEditUniDraft={setEditUniDraft}
                                editUniTitleRef={editUniTitleRef}
                                quickInputRef={quickInputRef}
                                handleStartUniInlineEdit={handleStartUniInlineEdit}
                                handleCancelUniInlineEdit={handleCancelUniInlineEdit}
                                handleSaveUniInlineEdit={handleSaveUniInlineEdit}
                                handleDuplicateTask={handleDuplicateTask}
                                handleDeleteTask={handleDeleteTask}
                                handleResetAllFilters={handleResetAllFilters}
                                onMarkDone={onMarkDone}
                                onDragStart={onDragStart}
                                onDragEnd={onDragEnd}
                                getSubjectColor={getSubjectColor}
                                computeDynamicPriority={computeDynamicPriority}
                                capitalize={capitalize}
                            />
                        )}
                    </div>
                </section>

                <aside
                    id="dashboard-notes-and-daily-tasks"
                    className={`daily-routine-right-30 ${isRoutineCollapsed ? 'is-collapsed' : ''}`}
                    aria-hidden={isRoutineCollapsed}
                >
                    <div className="daily-routine-panel-inner">
                        <DashboardStickyNote
                            onOpenNotes={onOpenNotes}
                            onHideRoutine={hideRoutineWorkspace}
                            hideRoutineButtonRef={hideRoutineButtonRef}
                            isRoutineExpanded={!isRoutineCollapsed}
                        />
                        <div className="routine-manager-scroll-wrap">
                            <GoogleTasksManager
                                ref={googleTasksRef}
                                routineTasks={routineTasks}
                                setRoutineTasks={setRoutineTasks}
                                triggerDeleteConfirmation={triggerDeleteConfirmation}
                            />
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}