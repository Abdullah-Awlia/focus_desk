import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
    Plus,
    Check,
    Trash2,
    Edit3,
    Copy,
    MoreVertical,
    GraduationCap,
    HelpCircle,
    RefreshCw,
    ClipboardCheck,
    ListTodo,
    Presentation,
    FolderGit2,
    FlaskConical,
    Mic,
    Wrench,
    BookOpen,
    Search,
    Microscope,
    X,
    Flag,
    ArrowUpDown,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Calendar,
    Tag,
    SlidersHorizontal,
    RotateCcw,
    Lock,
    PanelRightClose,
    PanelRightOpen
} from 'lucide-react';
import GoogleTasksManager from './GoogleTasksManager';
import './Dashboard.css';

const DEFAULT_NATURE_OPTIONS = [
    { label: 'Assignment', value: 'assignment', iconName: 'assignment' },
    { label: 'Quiz', value: 'quiz', iconName: 'quiz' },
    { label: 'Revise', value: 'revise', iconName: 'revise' },
    { label: 'Exam', value: 'exam', iconName: 'exam' },
    { label: 'Presentation', value: 'presentation', iconName: 'presentation' },
    { label: 'Project', value: 'project', iconName: 'project' },
    { label: 'Lab', value: 'lab', iconName: 'lab' },
    { label: 'Seminar', value: 'seminar', iconName: 'seminar' },
    { label: 'Workshop', value: 'workshop', iconName: 'workshop' },
    { label: 'Reading', value: 'reading', iconName: 'reading' },
    { label: 'Research', value: 'research', iconName: 'research' },
    { label: 'Practical', value: 'practical', iconName: 'practical' }
];

const SUBJECT_COLOR_PALETTE = [
    '#2563eb',
    '#0d9488',
    '#7c3aed',
    '#d97706',
    '#059669',
    '#db2777',
    '#4f46e5',
    '#ea580c',
    '#0284c7',
    '#65a30d'
];

const DEFAULT_PRIORITY_OPTIONS = [
    { label: 'Now', value: 'now' },
    { label: 'High', value: 'high' },
    { label: 'Medium', value: 'medium' },
    { label: 'Low', value: 'low' }
];

const DEFAULT_SUBJECTS = [
    'App. of Info. & Comm. Tech.',
    'Prog Fundamentals',
    'Applied Physics',
    'Functional English',
    'Pak Studies',
    'Islamic Studies'
];

const DEFAULT_ROUTINE_CATEGORIES = [
    'Development',
    'Leadership',
    'Learning New',
    'Writing Diary',
    'Praying Namaz',
    'Reminder',
    'Think'
];

const DEADLINE_FILTER_OPTIONS = [
    { label: 'Any Date', value: 'all_dates' },
    { label: 'Overdue', value: 'last_date' },
    { label: 'Today', value: 'current_date' },
    { label: '7 Days', value: 'next_7_days' },
    { label: '14 Days', value: 'next_14_days' }
];

const SORT_OPTIONS = [
    { label: 'Soonest Due', value: 'deadline_asc' },
    { label: 'Latest Due', value: 'deadline_desc' },
    { label: 'Priority High-Low', value: 'priority_desc' },
    { label: 'Priority Low-High', value: 'priority_asc' }
];

const WEEKDAYS_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const DASH_VIEW_STORAGE_KEY = 'focusdesk_dash_view_mode';
const MS_PER_DAY = 86400000;

const getSubjectColor = (subject, subjectsList = DEFAULT_SUBJECTS) => {
    const clean = String(subject || '').trim();
    if (!clean) return SUBJECT_COLOR_PALETTE[0];
    const idx = subjectsList.indexOf(clean);
    if (idx !== -1) {
        return SUBJECT_COLOR_PALETTE[idx % SUBJECT_COLOR_PALETTE.length];
    }
    let hash = 0;
    for (let i = 0; i < clean.length; i++) {
        hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
    }
    return SUBJECT_COLOR_PALETTE[hash % SUBJECT_COLOR_PALETTE.length];
};

const readInitialDashView = () => {
    try {
        const saved = localStorage.getItem(DASH_VIEW_STORAGE_KEY);
        if (saved === 'subject_grouped' || saved === 'cards') return saved;
        return 'subject_grouped';
    } catch {
        return 'subject_grouped';
    }
};

const readStorageJson = (key, fallback) => {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch {
        return fallback;
    }
};

const writeStorageJson = (key, value) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // ignore storage quota/permission errors
    }
};

const formatDisplayDate = (dateObj = new Date()) => {
    const parsed = dateObj instanceof Date ? dateObj : new Date(dateObj);
    if (isNaN(parsed.getTime())) {
        return new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
    return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const toStartOfDay = (input) => {
    if (!input) return null;
    if (input instanceof Date) {
        if (isNaN(input.getTime())) return null;
        return new Date(input.getFullYear(), input.getMonth(), input.getDate());
    }
    if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
        const [y, m, d] = input.trim().split('-').map(Number);
        return new Date(y, m - 1, d);
    }
    const parsed = new Date(input);
    if (isNaN(parsed.getTime())) return null;
    return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
};

const toIsoDayKey = (dayObj) => {
    if (!dayObj) return '';
    const y = dayObj.getFullYear();
    const m = String(dayObj.getMonth() + 1).padStart(2, '0');
    const d = String(dayObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

const getWeekDaysList = (weekOffset = 0, todayDay = toStartOfDay(new Date())) => {
    const dayIdx = todayDay.getDay(); // 0 = Sun
    const mondayOffset = (dayIdx === 0 ? -6 : 1 - dayIdx) + weekOffset * 7;
    const monday = new Date(todayDay.getFullYear(), todayDay.getMonth(), todayDay.getDate() + mondayOffset);

    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
        return {
            isoKey: toIsoDayKey(d),
            dayNum: d.getDate(),
            weekdayShort: d.toLocaleDateString('en-US', { weekday: 'short' }),
            monthShort: d.toLocaleDateString('en-US', { month: 'short' }),
            formattedDate: formatDisplayDate(d),
            isToday: toIsoDayKey(d) === toIsoDayKey(todayDay),
            dateObj: d
        };
    });
};

const autoResizeTextarea = (el) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(el.scrollHeight, 36)}px`;
};

const getDaysLeftFromDeadline = (deadlineStr, todayDay = toStartOfDay(new Date())) => {
    const dueDay = toStartOfDay(deadlineStr);
    if (!dueDay || !todayDay) return null;
    return Math.round((dueDay.getTime() - todayDay.getTime()) / MS_PER_DAY);
};

const formatDaysLeftReminder = (daysLeft) => {
    if (daysLeft === null || daysLeft === undefined) return '';
    if (daysLeft < 0) return `${Math.abs(daysLeft)}d overdue`;
    if (daysLeft === 0) return 'due today';
    if (daysLeft === 1) return '1d left';
    return `${daysLeft}d left`;
};

const computeDynamicPriority = (task, availablePriorities = DEFAULT_PRIORITY_OPTIONS, todayDay = toStartOfDay(new Date())) => {
    const fallbackSlug = availablePriorities[0]?.value || 'medium';
    const manual = (task.priority || '').toLowerCase();
    if (task.priorityLocked && manual) return manual;

    const daysLeft = getDaysLeftFromDeadline(task.date, todayDay);
    if (daysLeft === null) return manual || fallbackSlug;

    const hasPriority = (slug) => availablePriorities.some((p) => p.value === slug);

    if (daysLeft <= 0 && hasPriority('now')) return 'now';
    if (daysLeft <= 2 && hasPriority('high')) return 'high';
    if (daysLeft <= 7 && hasPriority('medium')) return 'medium';
    if (daysLeft > 7 && hasPriority('low')) return 'low';

    return manual || fallbackSlug;
};

const getPriorityRank = (slug, availablePriorities = DEFAULT_PRIORITY_OPTIONS) => {
    const clean = String(slug || 'medium').toLowerCase();
    const idx = availablePriorities.findIndex((p) => p.value === clean);
    if (idx !== -1) {
        return availablePriorities.length - idx;
    }
    if (clean === 'now') return 100;
    if (clean === 'high') return 80;
    if (clean === 'medium') return 60;
    if (clean === 'low') return 40;
    return 50;
};

const matchesDaysFilter = (diffDays, filterMode) => {
    if (!filterMode || filterMode === 'all_dates') return true;
    if (diffDays === null || diffDays === undefined) return false;

    switch (filterMode) {
        case 'last_date':
            return diffDays < 0;
        case 'current_date':
            return diffDays === 0;
        case 'due_soon_48h':
            return diffDays >= 0 && diffDays <= 2;
        case 'next_7_days':
            return diffDays >= 0 && diffDays <= 7;
        case 'next_14_days':
            return diffDays >= 0 && diffDays <= 14;
        default:
            return true;
    }
};

const getNatureIcon = (iconName) => {
    switch (iconName) {
        case 'assignment': return ClipboardCheck;
        case 'quiz': return HelpCircle;
        case 'revise': return RefreshCw;
        case 'exam': return GraduationCap;
        case 'presentation': return Presentation;
        case 'project': return FolderGit2;
        case 'lab': return FlaskConical;
        case 'seminar': return Mic;
        case 'workshop': return Wrench;
        case 'reading': return BookOpen;
        case 'research': return Search;
        case 'practical': return Microscope;
        default: return Tag;
    }
};

const getQuietPriorityTone = (value) => {
    const clean = String(value || 'medium').toLowerCase();
    if (clean === 'now' || clean === 'high' || clean === 'medium' || clean === 'low') {
        return `quiet-prio-${clean}`;
    }
    return 'quiet-prio-custom';
};

const readSidebarCollapsedState = () => {
    try {
        return localStorage.getItem('focusdesk_sidebar_collapsed') === 'true';
    } catch {
        return false;
    }
};

const capitalize = (value) => (value ? value.charAt(0).toUpperCase() + value.slice(1) : '');

const shortSubjectLabel = (sub) => {
    if (sub === 'App. of Info. & Comm. Tech.') return 'ICT';
    if (sub === 'Prog Fundamentals') return 'PF';
    return sub;
};

function MiniCalendarPicker({ selectedDateStr, onSelectDate, onClose, dropUp = false, leftOffset = null }) {
    const initialDay = toStartOfDay(selectedDateStr) || toStartOfDay(new Date());
    const [viewMonthDate, setViewMonthDate] = useState(
        () => new Date(initialDay.getFullYear(), initialDay.getMonth(), 1)
    );

    useEffect(() => {
        const day = toStartOfDay(selectedDateStr);
        if (day) {
            setViewMonthDate((prev) =>
                prev.getFullYear() === day.getFullYear() && prev.getMonth() === day.getMonth()
                    ? prev
                    : new Date(day.getFullYear(), day.getMonth(), 1)
            );
        }
    }, [selectedDateStr]);

    const year = viewMonthDate.getFullYear();
    const month = viewMonthDate.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const todayDay = toStartOfDay(new Date());
    const selectedDay = toStartOfDay(selectedDateStr);

    const cells = useMemo(() => {
        const list = [];
        for (let i = 0; i < firstWeekday; i++) {
            list.push({ dayNum: null, key: `empty-${i}` });
        }
        for (let d = 1; d <= totalDays; d++) {
            list.push({ dayNum: d, key: `day-${year}-${month}-${d}` });
        }
        return list;
    }, [firstWeekday, totalDays, year, month]);

    const pickOffsetDays = (offset) => {
        const target = new Date(todayDay.getFullYear(), todayDay.getMonth(), todayDay.getDate() + offset);
        onSelectDate(formatDisplayDate(target));
        onClose();
    };

    const monthLabel = viewMonthDate.toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric'
    });

    return (
        <div
            className={`uni-quick-popover mini-cal-popover ${leftOffset === null ? 'right-aligned' : ''} ${dropUp ? 'is-drop-up' : ''}`}
            style={leftOffset !== null ? { left: `${leftOffset}px`, right: 'auto' } : undefined}
            role="dialog"
            aria-label="Select due date"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="mini-cal-header">
                <button
                    type="button"
                    className="mini-cal-nav-btn"
                    onClick={() => setViewMonthDate(new Date(year, month - 1, 1))}
                    aria-label="Previous month"
                >
                    <ChevronLeft size={13} />
                </button>
                <span className="mini-cal-month-title">{monthLabel}</span>
                <button
                    type="button"
                    className="mini-cal-nav-btn"
                    onClick={() => setViewMonthDate(new Date(year, month + 1, 1))}
                    aria-label="Next month"
                >
                    <ChevronRight size={13} />
                </button>
            </div>

            <div className="mini-cal-weekdays">
                {WEEKDAYS_SHORT.map((wd) => (
                    <span key={wd} className="mini-cal-weekday">{wd}</span>
                ))}
            </div>

            <div className="mini-cal-grid">
                {cells.map((cell) => {
                    if (!cell.dayNum) {
                        return <span key={cell.key} className="mini-cal-empty" />;
                    }
                    const isToday =
                        todayDay &&
                        year === todayDay.getFullYear() &&
                        month === todayDay.getMonth() &&
                        cell.dayNum === todayDay.getDate();
                    const isSelected =
                        selectedDay &&
                        year === selectedDay.getFullYear() &&
                        month === selectedDay.getMonth() &&
                        cell.dayNum === selectedDay.getDate();

                    return (
                        <button
                            key={cell.key}
                            type="button"
                            className={`mini-cal-day-btn ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}`}
                            onClick={() => {
                                onSelectDate(formatDisplayDate(new Date(year, month, cell.dayNum)));
                                onClose();
                            }}
                        >
                            {cell.dayNum}
                        </button>
                    );
                })}
            </div>

            <div className="mini-cal-shortcuts">
                <button type="button" className="mini-cal-shortcut-btn" onClick={() => pickOffsetDays(0)}>
                    Today
                </button>
                <button type="button" className="mini-cal-shortcut-btn" onClick={() => pickOffsetDays(1)}>
                    Tomorrow
                </button>
                <button type="button" className="mini-cal-shortcut-btn" onClick={() => pickOffsetDays(7)}>
                    +7d
                </button>
            </div>
        </div>
    );
}

export default function Dashboard({
    tasks,
    setTasks,
    routineTasks,
    setRoutineTasks,
    onMarkDone,
    routineFocusSignal,
    triggerDeleteConfirmation,
    onDragStart,
    onDragEnd,
    isDoneBasketOpen = false,
    isSidebarCollapsed: controlledSidebarCollapsed,
    dashViewMode: controlledDashViewMode,
    setDashViewMode: controlledSetDashViewMode
}) {
    const [uniSubjects, setUniSubjects] = useState(() => readStorageJson('focusdesk_uni_subjects', DEFAULT_SUBJECTS));
    const [uniNatures, setUniNatures] = useState(() => readStorageJson('focusdesk_uni_natures', DEFAULT_NATURE_OPTIONS));
    const [uniPriorities, setUniPriorities] = useState(() => {
        const parsed = readStorageJson('focusdesk_uni_priorities', null);
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PRIORITY_OPTIONS;
    });
    const [routineCategories, setRoutineCategories] = useState(() =>
        readStorageJson('focusdesk_routine_categories', DEFAULT_ROUTINE_CATEGORIES)
    );

    const [isRoutineCollapsed, setIsRoutineCollapsed] = useState(() => {
        try {
            return localStorage.getItem('focusdesk_routine_collapsed') === 'true';
        } catch {
            return false;
        }
    });

    const [localDashViewMode, setLocalDashViewMode] = useState(readInitialDashView);
    const dashViewMode = controlledDashViewMode || localDashViewMode;
    const setDashViewMode = controlledSetDashViewMode || setLocalDashViewMode;

    // Dock week & day state
    const [dockWeekOffset, setDockWeekOffset] = useState(0); // 0 = current week, 1 = next week
    const [dockDrawerDayIso, setDockDrawerDayIso] = useState(null); // day isoKey when drawer is open
    const [dockAppliedFilter, setDockAppliedFilter] = useState(null); // null | { weekOffset: number, dayIso: string | null }

    const [revealedTaskIds, setRevealedTaskIds] = useState([]);

    const [fallbackSidebarCollapsed, setFallbackSidebarCollapsed] = useState(readSidebarCollapsedState);
    const isSidebarCollapsed =
        typeof controlledSidebarCollapsed === 'boolean' ? controlledSidebarCollapsed : fallbackSidebarCollapsed;

    const [hasTasksScrollbar, setHasTasksScrollbar] = useState(false);

    const [searchQuery, setSearchQuery] = useState('');
    const [filterNature, setFilterNature] = useState('All');
    const [filterSubject, setFilterSubject] = useState('All Subjects');
    const [filterPriority, setFilterPriority] = useState('All Priorities');
    const [filterDate, setFilterDate] = useState('all_dates');
    const [sortBy, setSortBy] = useState('deadline_asc');

    const [openFilterMenu, setOpenFilterMenu] = useState(null);
    const [openQuickMenu, setOpenQuickMenu] = useState(null);

    const [isTaxonomyDrawerOpen, setIsTaxonomyDrawerOpen] = useState(false);
    const [taxonomyTab, setTaxonomyTab] = useState('university');
    const [newSubjectInput, setNewSubjectInput] = useState('');
    const [newNatureLabel, setNewNatureLabel] = useState('');
    const [newPriorityLabel, setNewPriorityLabel] = useState('');
    const [newRoutineCatInput, setNewRoutineCatInput] = useState('');

    const [todayStr, setTodayStr] = useState(() => formatDisplayDate(new Date()));

    const [quickTitle, setQuickTitle] = useState('');
    const [quickSubject, setQuickSubject] = useState(() => readStorageJson('focusdesk_uni_subjects', DEFAULT_SUBJECTS)[0] || 'General');
    const [quickBadge, setQuickBadge] = useState(() => readStorageJson('focusdesk_uni_natures', DEFAULT_NATURE_OPTIONS)[0]?.value || 'assignment');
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
    const [openEditPicker, setOpenEditPicker] = useState(null);
    const [openCardMenuId, setOpenCardMenuId] = useState(null);
    const [editCalendarPos, setEditCalendarPos] = useState({ dropUp: false, leftOffset: null });

    const googleTasksRef = useRef(null);
    const quickInputRef = useRef(null);
    const editUniTitleRef = useRef(null);
    const tasksScrollRef = useRef(null);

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
        try {
            localStorage.setItem(DASH_VIEW_STORAGE_KEY, dashViewMode);
        } catch {
            // ignore
        }
    }, [dashViewMode]);

    useEffect(() => {
        try {
            localStorage.setItem('focusdesk_routine_collapsed', String(isRoutineCollapsed));
        } catch {
            // ignore
        }
    }, [isRoutineCollapsed]);

    useEffect(() => {
        const handleOutsideOrEscape = (e) => {
            if (e.type === 'keydown' && e.key === 'Escape') {
                setOpenFilterMenu(null);
                setOpenQuickMenu(null);
                setOpenEditPicker(null);
                setOpenCardMenuId(null);
                setEditCalendarPos({ dropUp: false, leftOffset: null });
                setDockDrawerDayIso(null);
                return;
            }
            if (e.type === 'mousedown') {
                if (!e.target.closest('.collapsible-filter-wrapper') && !e.target.closest('.uni-quick-chip-wrap')) {
                    setOpenFilterMenu(null);
                    setOpenQuickMenu(null);
                }
                if (!e.target.closest('.uni-quick-chip-wrap')) {
                    setOpenEditPicker(null);
                    setEditCalendarPos({ dropUp: false, leftOffset: null });
                }
                if (!e.target.closest('.task-card-menu-wrap')) {
                    setOpenCardMenuId(null);
                }
                if (!e.target.closest('.week-dock-shell')) {
                    setDockDrawerDayIso(null);
                }
            }
        };

        document.addEventListener('mousedown', handleOutsideOrEscape);
        document.addEventListener('keydown', handleOutsideOrEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutsideOrEscape);
            document.removeEventListener('keydown', handleOutsideOrEscape);
        };
    }, []);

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
                setIsRoutineCollapsed((prev) => !prev);
                return;
            }

            if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
                if (activeEl !== quickInputRef.current && quickInputRef.current) {
                    quickInputRef.current.focus();
                }
            }
        };

        window.addEventListener('keydown', handleShortcuts);
        return () => window.removeEventListener('keydown', handleShortcuts);
    }, [isDoneBasketOpen]);

    useEffect(() => {
        if (typeof controlledSidebarCollapsed === 'boolean') return;

        const syncFallbackState = () => {
            setFallbackSidebarCollapsed(readSidebarCollapsedState());
        };

        window.addEventListener('storage', syncFallbackState);
        window.addEventListener('focus', syncFallbackState);
        return () => {
            window.removeEventListener('storage', syncFallbackState);
            window.removeEventListener('focus', syncFallbackState);
        };
    }, [controlledSidebarCollapsed]);

    useEffect(() => {
        if (!isRoutineCollapsed && routineFocusSignal > 0 && googleTasksRef.current) {
            googleTasksRef.current.focusInput();
        }
    }, [routineFocusSignal, isRoutineCollapsed]);

    useEffect(() => {
        writeStorageJson('focusdesk_uni_subjects', uniSubjects);
        if (filterSubject !== 'All Subjects' && !uniSubjects.includes(filterSubject)) {
            setFilterSubject('All Subjects');
        }
        if (!uniSubjects.includes(quickSubject)) {
            setQuickSubject(uniSubjects[0] || 'General');
        }
    }, [uniSubjects, filterSubject, quickSubject]);

    useEffect(() => {
        writeStorageJson('focusdesk_uni_natures', uniNatures);
        if (filterNature !== 'All' && !uniNatures.some((n) => n.value === filterNature)) {
            setFilterNature('All');
        }
        if (!uniNatures.some((n) => n.value === quickBadge)) {
            setQuickBadge(uniNatures[0]?.value || 'assignment');
        }
    }, [uniNatures, filterNature, quickBadge]);

    useEffect(() => {
        writeStorageJson('focusdesk_uni_priorities', uniPriorities);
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
        writeStorageJson('focusdesk_routine_categories', routineCategories);
    }, [routineCategories]);

    useEffect(() => {
        if (filterSubject !== 'All Subjects') {
            setQuickSubject(filterSubject);
        }
    }, [filterSubject]);

    useEffect(() => {
        if (filterNature !== 'All') {
            setQuickBadge(filterNature);
        }
    }, [filterNature]);

    useEffect(() => {
        if (editingUniTaskId !== null && editUniTitleRef.current) {
            const el = editUniTitleRef.current;
            el.focus();
            const len = el.value.length;
            el.setSelectionRange(len, len);
            autoResizeTextarea(el);
        }
    }, [editingUniTaskId]);

    const persistTasks = useCallback((updatedOrFn) => {
        setTasks((prev) => {
            const next = typeof updatedOrFn === 'function' ? updatedOrFn(prev) : updatedOrFn;
            writeStorageJson('bs_cs_tasks', next);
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

    const dockWeekDays = useMemo(() => {
        const todayDay = toStartOfDay(new Date());
        const days = getWeekDaysList(dockWeekOffset, todayDay);
        const countByIso = new Map();
        enrichedTasks.forEach((t) => {
            if (!t.dueIsoKey) return;
            countByIso.set(t.dueIsoKey, (countByIso.get(t.dueIsoKey) || 0) + 1);
        });
        return days.map((d) => ({
            ...d,
            taskCount: countByIso.get(d.isoKey) || 0
        }));
    }, [dockWeekOffset, enrichedTasks, todayStr]);

    const activeDrawerDay = useMemo(() => {
        if (!dockDrawerDayIso) return null;
        const found = dockWeekDays.find((d) => d.isoKey === dockDrawerDayIso);
        if (!found) return null;
        const dayTasks = enrichedTasks.filter((t) => t.dueIsoKey === dockDrawerDayIso);
        return { ...found, dayTasks };
    }, [dockDrawerDayIso, dockWeekDays, enrichedTasks]);

    const appliedWeekIsoSet = useMemo(() => {
        if (!dockAppliedFilter) return null;
        const todayDay = toStartOfDay(new Date());
        const weekDays = getWeekDaysList(dockAppliedFilter.weekOffset, todayDay);
        if (dockAppliedFilter.dayIso) {
            return new Set([dockAppliedFilter.dayIso]);
        }
        return new Set(weekDays.map((d) => d.isoKey));
    }, [dockAppliedFilter, todayStr]);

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
        isSidebarCollapsed,
        isTaxonomyDrawerOpen,
        hasActiveFilters
    ]);

    const computedTaskColumns = useMemo(() => {
        if (isSidebarCollapsed && isRoutineCollapsed) return 3;
        return 2;
    }, [isSidebarCollapsed, isRoutineCollapsed]);

    const groupedColumns = useMemo(() => {
        const colCount = computedTaskColumns === 3 ? 3 : 2;
        const perColTarget = colCount === 3 ? 2 : 3;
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
    }, [subjectGroups, computedTaskColumns]);

    const handleResetAllFilters = useCallback(() => {
        setSearchQuery('');
        setFilterSubject('All Subjects');
        setFilterNature('All');
        setFilterPriority('All Priorities');
        setFilterDate('all_dates');
        setSortBy('deadline_asc');
        setDockAppliedFilter(null);
        setDockDrawerDayIso(null);
        setOpenFilterMenu(null);
    }, []);

    const handleApplyDockFilter = useCallback((weekOffset, dayIso = null) => {
        setDockAppliedFilter({ weekOffset, dayIso });
        setDockDrawerDayIso(null);
    }, []);

    const handleQuickCreateUniTask = (e) => {
        e.preventDefault();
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
        setOpenQuickMenu(null);
    };

    const handleStartUniInlineEdit = useCallback((task) => {
        setOpenCardMenuId(null);
        setEditingUniTaskId(task.id);
        setOpenEditPicker(null);
        setEditCalendarPos({ dropUp: false, leftOffset: null });
        setRevealedTaskIds((prev) => (prev.includes(task.id) ? prev : [...prev, task.id]));
        setEditUniDraft({
            title: task.title || '',
            subject: task.subject || uniSubjects[0] || 'General',
            badge: task.badge || uniNatures[0]?.value || 'assignment',
            priority: task.effectivePriority || task.priority || 'medium',
            priorityLocked: Boolean(task.priorityLocked),
            date: task.date || formatDisplayDate(new Date())
        });
    }, [uniSubjects, uniNatures]);

    const handleCancelUniInlineEdit = useCallback(() => {
        setEditingUniTaskId(null);
        setOpenEditPicker(null);
        setEditCalendarPos({ dropUp: false, leftOffset: null });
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

        const formattedDeadline = formatDisplayDate(editUniDraft.date);
        const finalPriority = editUniDraft.priorityLocked
            ? editUniDraft.priority
            : computeDynamicPriority({ date: formattedDeadline }, uniPriorities);

        persistTasks((prev) =>
            prev.map((t) =>
                t.id === taskId
                    ? {
                        ...t,
                        title: trimmedTitle,
                        subject: editUniDraft.subject || t.subject,
                        badge: editUniDraft.badge || t.badge,
                        priority: finalPriority || 'medium',
                        priorityLocked: Boolean(editUniDraft.priorityLocked),
                        date: formattedDeadline
                    }
                    : t
            )
        );
        setEditingUniTaskId(null);
        setOpenEditPicker(null);
        setEditCalendarPos({ dropUp: false, leftOffset: null });
    };

    const handleDuplicateTask = useCallback((task) => {
        setOpenCardMenuId(null);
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

    const handleAddSubject = (e) => {
        e.preventDefault();
        const trimmed = newSubjectInput.trim();
        if (!trimmed || uniSubjects.includes(trimmed)) return;
        setUniSubjects((prev) => [...prev, trimmed]);
        setQuickSubject(trimmed);
        setNewSubjectInput('');
    };

    const handleRemoveSubject = (subToRemove) => {
        if (uniSubjects.length <= 1) return;
        setUniSubjects((prev) => prev.filter((s) => s !== subToRemove));
    };

    const handleAddNature = (e) => {
        e.preventDefault();
        const trimmedLabel = newNatureLabel.trim();
        if (!trimmedLabel) return;
        const slug = trimmedLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (!slug || uniNatures.some((n) => n.value === slug)) return;

        setUniNatures((prev) => [...prev, { label: trimmedLabel, value: slug, iconName: 'custom' }]);
        setQuickBadge(slug);
        setNewNatureLabel('');
    };

    const handleRemoveNature = (valueToRemove) => {
        if (uniNatures.length <= 1) return;
        setUniNatures((prev) => prev.filter((n) => n.value !== valueToRemove));
    };

    const handleAddPriority = (e) => {
        e.preventDefault();
        const trimmedLabel = newPriorityLabel.trim();
        if (!trimmedLabel) return;
        const slug = trimmedLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (!slug || uniPriorities.some((p) => p.value === slug)) return;

        setUniPriorities((prev) => [...prev, { label: trimmedLabel, value: slug }]);
        setQuickPriority(slug);
        setQuickPriorityManual(true);
        setNewPriorityLabel('');
    };

    const handleRemovePriority = (valueToRemove) => {
        if (uniPriorities.length <= 1) return;
        setUniPriorities((prev) => prev.filter((p) => p.value !== valueToRemove));
    };

    const handleAddRoutineCategory = (e) => {
        e.preventDefault();
        const trimmed = newRoutineCatInput.trim();
        if (!trimmed || routineCategories.includes(trimmed)) return;
        setRoutineCategories((prev) => [...prev, trimmed]);
        setNewRoutineCatInput('');
    };

    const handleRemoveRoutineCategory = (catToRemove) => {
        if (routineCategories.length <= 1) return;
        setRoutineCategories((prev) => prev.filter((c) => c !== catToRemove));
    };

    const handleDeleteTask = useCallback((id) => {
        setOpenCardMenuId(null);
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

    const computePopoverPlacement = (triggerEl, { width = 232, height = 265 } = {}) => {
        if (!triggerEl) return { dropUp: false, leftOffset: null };

        const anchorEl = triggerEl.closest('.uni-quick-chip-wrap') || triggerEl;
        const anchorRect = anchorEl.getBoundingClientRect();
        const rect = triggerEl.getBoundingClientRect();
        const sectionEl = triggerEl.closest('.tasks-overview-card') || triggerEl.closest('.card');
        const bounds = sectionEl
            ? sectionEl.getBoundingClientRect()
            : { left: 0, right: window.innerWidth, top: 0, bottom: window.innerHeight };

        const leftPad = 28;
        const rightPad = 14;
        const clampedWidth = Math.min(width, Math.max(180, bounds.right - bounds.left - leftPad - rightPad));

        const spaceBelow = Math.min(bounds.bottom, window.innerHeight) - rect.bottom - rightPad;
        const spaceAbove = rect.top - Math.max(bounds.top, 0) - rightPad;
        const dropUp = spaceBelow < height + 8 && spaceAbove > spaceBelow;

        let desiredViewportLeft = rect.right - clampedWidth;
        const minViewportLeft = bounds.left + leftPad;
        const maxViewportLeft = bounds.right - rightPad - clampedWidth;

        if (desiredViewportLeft < minViewportLeft) {
            desiredViewportLeft = minViewportLeft;
        } else if (desiredViewportLeft > maxViewportLeft) {
            desiredViewportLeft = maxViewportLeft;
        }

        const leftOffset = Math.round(desiredViewportLeft - anchorRect.left);
        return { dropUp, leftOffset };
    };

    const handleToggleEditDatePicker = (e) => {
        const opening = openEditPicker !== 'date';
        const triggerEl = e.currentTarget;

        if (!opening) {
            setOpenEditPicker(null);
            setEditCalendarPos({ dropUp: false, leftOffset: null });
            return;
        }

        setOpenEditPicker('date');
        triggerEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                setEditCalendarPos(
                    computePopoverPlacement(triggerEl, { width: 232, height: 265 })
                );
            });
        });
    };

    const activeNatureFilterObj = useMemo(() => {
        if (filterNature === 'All') return { label: 'All Types', iconName: null };
        return natureMap.get(filterNature) || { label: capitalize(filterNature), iconName: null };
    }, [filterNature, natureMap]);

    const activePriorityFilterObj = useMemo(() => {
        if (filterPriority === 'All Priorities') return { label: 'All Priorities', value: 'all' };
        return priorityMap.get(filterPriority) || { label: capitalize(filterPriority), value: filterPriority };
    }, [filterPriority, priorityMap]);

    const activeDateFilterObj = useMemo(() => {
        return DEADLINE_FILTER_OPTIONS.find((o) => o.value === filterDate) || DEADLINE_FILTER_OPTIONS[0];
    }, [filterDate]);

    const activeSortObj = useMemo(() => {
        return SORT_OPTIONS.find((o) => o.value === sortBy) || SORT_OPTIONS[0];
    }, [sortBy]);

    const activeQuickNatureLabel =
        natureMap.get(quickBadge)?.label || capitalize(quickBadge);

    const activeQuickPriorityObj =
        priorityMap.get(quickPriority) || {
            label: capitalize(quickPriority || 'medium'),
            value: quickPriority || 'medium'
        };

    const isGroupedView = dashViewMode === 'subject_grouped';

    const dockRangeLabel = useMemo(() => {
        if (dockWeekDays.length === 0) return '';
        const first = dockWeekDays[0];
        const last = dockWeekDays[dockWeekDays.length - 1];
        return `${first.monthShort} ${first.dayNum} – ${last.monthShort} ${last.dayNum}`;
    }, [dockWeekDays]);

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
            <div
                className={`dashboard-split-30-right ${isRoutineCollapsed ? 'is-routine-collapsed' : ''}`}
            >
                <section className="card tasks-overview-card">
                    <div className="card-header">
                        <h2>
                            <GraduationCap size={16} />
                            <span>University Tasks</span>
                        </h2>

                        <div className="card-header-right-group">
                            <div className="dash-focus-segmented" role="group" aria-label="Task time filter">
                                <button
                                    type="button"
                                    className={`dash-focus-seg-btn ${filterDate === 'all_dates' && !dockAppliedFilter ? 'active' : ''}`}
                                    onClick={() => {
                                        setFilterDate('all_dates');
                                        setDockAppliedFilter(null);
                                    }}
                                >
                                    <span>All Tasks ({tasks.length})</span>
                                </button>
                                <button
                                    type="button"
                                    className={`dash-focus-seg-btn ${filterDate === 'due_soon_48h' ? 'active' : ''}`}
                                    onClick={() =>
                                        setFilterDate((prev) => (prev === 'due_soon_48h' ? 'all_dates' : 'due_soon_48h'))
                                    }
                                >
                                    <span>Due Soon ({urgentReminderCount})</span>
                                </button>
                                <button
                                    type="button"
                                    className={`dash-focus-seg-btn ${filterDate === 'last_date' ? 'active' : ''}`}
                                    onClick={() =>
                                        setFilterDate((prev) => (prev === 'last_date' ? 'all_dates' : 'last_date'))
                                    }
                                >
                                    <span>Overdue ({overdueCount})</span>
                                </button>
                            </div>

                            <button
                                type="button"
                                className={`taxonomy-tab-btn ${isTaxonomyDrawerOpen ? 'active' : ''}`}
                                onClick={() => setIsTaxonomyDrawerOpen((prev) => !prev)}
                            >
                                <SlidersHorizontal size={12} />
                                <span>{isTaxonomyDrawerOpen ? 'Close Subjects & Tags' : 'Subjects & Tags'}</span>
                            </button>

                            <button
                                type="button"
                                className="routine-toggle-btn"
                                onClick={() => setIsRoutineCollapsed((prev) => !prev)}
                                aria-expanded={!isRoutineCollapsed}
                            >
                                {isRoutineCollapsed ? <PanelRightOpen size={13} /> : <PanelRightClose size={13} />}
                                <span>{isRoutineCollapsed ? 'Show Daily Routine' : 'Hide Daily Routine'}</span>
                            </button>
                        </div>
                    </div>

                    {appliedFilterLabel && (
                        <div className="dock-active-filter-banner">
                            <span>
                                Showing tasks for <strong>{appliedFilterLabel}</strong> ({filteredAndSortedTasks.length} {filteredAndSortedTasks.length === 1 ? 'task' : 'tasks'})
                            </span>
                            <button
                                type="button"
                                className="dock-clear-filter-link"
                                onClick={() => setDockAppliedFilter(null)}
                            >
                                <X size={12} />
                                <span>Clear Dock Filter</span>
                            </button>
                        </div>
                    )}

                    {isTaxonomyDrawerOpen && (
                        <div className="taxonomy-manager-drawer">
                            <div className="taxonomy-drawer-top">
                                <div className="taxonomy-subtabs">
                                    <button
                                        type="button"
                                        className={`taxonomy-subtab ${taxonomyTab === 'university' ? 'active' : ''}`}
                                        onClick={() => setTaxonomyTab('university')}
                                    >
                                        Subjects, Types &amp; Priorities
                                    </button>
                                    <button
                                        type="button"
                                        className={`taxonomy-subtab ${taxonomyTab === 'routine' ? 'active' : ''}`}
                                        onClick={() => setTaxonomyTab('routine')}
                                    >
                                        Routine Categories
                                    </button>
                                </div>
                                <button
                                    type="button"
                                    className="taxonomy-close-btn"
                                    onClick={() => setIsTaxonomyDrawerOpen(false)}
                                    aria-label="Close subjects and tags editor"
                                >
                                    <X size={13} />
                                </button>
                            </div>

                            {taxonomyTab === 'university' ? (
                                <div className="taxonomy-grid-3col">
                                    <div className="taxonomy-section">
                                        <div className="taxonomy-section-title">Subjects</div>
                                        <form onSubmit={handleAddSubject} className="taxonomy-add-form">
                                            <input
                                                type="text"
                                                placeholder="New subject name..."
                                                value={newSubjectInput}
                                                onChange={(e) => setNewSubjectInput(e.target.value)}
                                                className="taxonomy-input"
                                            />
                                            <button type="submit" className="taxonomy-add-btn">
                                                <Plus size={12} /> Add Subject
                                            </button>
                                        </form>
                                        <div className="taxonomy-chip-list">
                                            {uniSubjects.map((sub) => (
                                                <span key={sub} className="taxonomy-chip">
                                                    <span>{sub}</span>
                                                    {uniSubjects.length > 1 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveSubject(sub)}
                                                            className="taxonomy-chip-remove"
                                                            aria-label={`Remove ${sub}`}
                                                        >
                                                            <X size={10} />
                                                        </button>
                                                    )}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="taxonomy-section">
                                        <div className="taxonomy-section-title">Task Types</div>
                                        <form onSubmit={handleAddNature} className="taxonomy-add-form">
                                            <input
                                                type="text"
                                                placeholder="New task type..."
                                                value={newNatureLabel}
                                                onChange={(e) => setNewNatureLabel(e.target.value)}
                                                className="taxonomy-input"
                                            />
                                            <button type="submit" className="taxonomy-add-btn">
                                                <Plus size={12} /> Add Type
                                            </button>
                                        </form>
                                        <div className="taxonomy-chip-list">
                                            {uniNatures.map((nat) => (
                                                <span key={nat.value} className="taxonomy-chip">
                                                    <span>{nat.label}</span>
                                                    {uniNatures.length > 1 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveNature(nat.value)}
                                                            className="taxonomy-chip-remove"
                                                            aria-label={`Remove ${nat.label}`}
                                                        >
                                                            <X size={10} />
                                                        </button>
                                                    )}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="taxonomy-section">
                                        <div className="taxonomy-section-title">Priorities</div>
                                        <form onSubmit={handleAddPriority} className="taxonomy-add-form">
                                            <input
                                                type="text"
                                                placeholder="New priority level..."
                                                value={newPriorityLabel}
                                                onChange={(e) => setNewPriorityLabel(e.target.value)}
                                                className="taxonomy-input"
                                            />
                                            <button type="submit" className="taxonomy-add-btn">
                                                <Plus size={12} /> Add Priority
                                            </button>
                                        </form>
                                        <div className="taxonomy-chip-list">
                                            {uniPriorities.map((prio) => (
                                                <span key={prio.value} className="taxonomy-chip">
                                                    <span>{prio.label}</span>
                                                    {uniPriorities.length > 1 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemovePriority(prio.value)}
                                                            className="taxonomy-chip-remove"
                                                            aria-label={`Remove ${prio.label}`}
                                                        >
                                                            <X size={10} />
                                                        </button>
                                                    )}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="taxonomy-section">
                                    <div className="taxonomy-section-title">Routine Categories</div>
                                    <form onSubmit={handleAddRoutineCategory} className="taxonomy-add-form">
                                        <input
                                            type="text"
                                            placeholder="New routine category..."
                                            value={newRoutineCatInput}
                                            onChange={(e) => setNewRoutineCatInput(e.target.value)}
                                            className="taxonomy-input"
                                        />
                                        <button type="submit" className="taxonomy-add-btn">
                                            <Plus size={12} /> Add Category
                                        </button>
                                    </form>
                                    <div className="taxonomy-chip-list">
                                        {routineCategories.map((cat) => (
                                            <span key={cat} className="taxonomy-chip">
                                                <span>{cat}</span>
                                                {routineCategories.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveRoutineCategory(cat)}
                                                        className="taxonomy-chip-remove"
                                                        aria-label={`Remove ${cat}`}
                                                    >
                                                        <X size={10} />
                                                    </button>
                                                )}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <form onSubmit={handleQuickCreateUniTask} className="uni-quick-create-form">
                        <div className="uni-quick-input-shell">
                            <div className="uni-quick-chip-wrap">
                                <button
                                    type="button"
                                    className={`uni-quick-chip subject-chip ${openQuickMenu === 'subject' ? 'is-open' : ''}`}
                                    onClick={() => setOpenQuickMenu((p) => (p === 'subject' ? null : 'subject'))}
                                >
                                    <span
                                        className="cal-task-dot"
                                        style={{ backgroundColor: subjectColorMap.get(quickSubject) || getSubjectColor(quickSubject, uniSubjects) }}
                                    />
                                    <BookOpen size={12} />
                                    <span>Subject: {shortSubjectLabel(quickSubject)}</span>
                                    <ChevronDown size={11} />
                                </button>

                                {openQuickMenu === 'subject' && (
                                    <div className="uni-quick-popover">
                                        <div className="uni-quick-popover-title">Pick Subject</div>
                                        {uniSubjects.map((sub) => (
                                            <button
                                                key={sub}
                                                type="button"
                                                className={`uni-quick-popover-item ${quickSubject === sub ? 'active' : ''}`}
                                                onClick={() => {
                                                    setQuickSubject(sub);
                                                    setOpenQuickMenu(null);
                                                    quickInputRef.current?.focus();
                                                }}
                                            >
                                                <span
                                                    className="cal-task-dot"
                                                    style={{ backgroundColor: subjectColorMap.get(sub) || getSubjectColor(sub, uniSubjects) }}
                                                />
                                                <span>{sub}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <input
                                ref={quickInputRef}
                                type="text"
                                className="uni-quick-input"
                                placeholder="Type a university task and press Enter..."
                                value={quickTitle}
                                onChange={(e) => setQuickTitle(e.target.value)}
                            />

                            <div className="uni-quick-chip-wrap">
                                <button
                                    type="button"
                                    className={`uni-quick-chip date-chip ${openQuickMenu === 'date' ? 'is-open' : ''}`}
                                    onClick={() => setOpenQuickMenu((p) => (p === 'date' ? null : 'date'))}
                                >
                                    <Calendar size={11} />
                                    <span>Due: {quickDeadline}</span>
                                    <ChevronDown size={10} />
                                </button>

                                {openQuickMenu === 'date' && (
                                    <MiniCalendarPicker
                                        selectedDateStr={quickDeadline}
                                        onSelectDate={(formattedDate) => {
                                            setQuickDeadline(formattedDate);
                                            quickInputRef.current?.focus();
                                        }}
                                        onClose={() => setOpenQuickMenu(null)}
                                    />
                                )}
                            </div>

                            <div className="uni-quick-chip-wrap">
                                <button
                                    type="button"
                                    className={`uni-quick-chip ${getQuietPriorityTone(activeQuickPriorityObj.value)} ${openQuickMenu === 'priority' ? 'is-open' : ''}`}
                                    onClick={() => setOpenQuickMenu((p) => (p === 'priority' ? null : 'priority'))}
                                >
                                    <Flag size={11} />
                                    <span>Priority: {activeQuickPriorityObj.label}</span>
                                    <ChevronDown size={11} />
                                </button>

                                {openQuickMenu === 'priority' && (
                                    <div className="uni-quick-popover right-aligned">
                                        <div className="uni-quick-popover-title">Set Priority</div>
                                        <button
                                            type="button"
                                            className={`uni-quick-popover-item ${!quickPriorityManual ? 'active' : ''}`}
                                            onClick={() => {
                                                setQuickPriorityManual(false);
                                                setQuickPriority(computeDynamicPriority({ date: quickDeadline }, uniPriorities));
                                                setOpenQuickMenu(null);
                                                quickInputRef.current?.focus();
                                            }}
                                        >
                                            <span>Auto from Due Date</span>
                                        </button>
                                        {uniPriorities.map((opt) => (
                                            <button
                                                key={opt.value}
                                                type="button"
                                                className={`uni-quick-popover-item ${quickPriorityManual && quickPriority === opt.value ? 'active' : ''}`}
                                                onClick={() => {
                                                    setQuickPriority(opt.value);
                                                    setQuickPriorityManual(true);
                                                    setOpenQuickMenu(null);
                                                    quickInputRef.current?.focus();
                                                }}
                                            >
                                                <span>{opt.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="uni-quick-chip-wrap">
                                <button
                                    type="button"
                                    className={`uni-quick-chip ${openQuickMenu === 'nature' ? 'is-open' : ''}`}
                                    onClick={() => setOpenQuickMenu((p) => (p === 'nature' ? null : 'nature'))}
                                >
                                    <Tag size={11} />
                                    <span>Type: {activeQuickNatureLabel}</span>
                                    <ChevronDown size={11} />
                                </button>

                                {openQuickMenu === 'nature' && (
                                    <div className="uni-quick-popover right-aligned">
                                        <div className="uni-quick-popover-title">Pick Task Type</div>
                                        {uniNatures.map((opt) => {
                                            const IconComp = getNatureIcon(opt.iconName);
                                            return (
                                                <button
                                                    key={opt.value}
                                                    type="button"
                                                    className={`uni-quick-popover-item ${quickBadge === opt.value ? 'active' : ''}`}
                                                    onClick={() => {
                                                        setQuickBadge(opt.value);
                                                        setOpenQuickMenu(null);
                                                        quickInputRef.current?.focus();
                                                    }}
                                                >
                                                    <IconComp size={12} />
                                                    <span>{opt.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {quickTitle.trim() && (
                                <button type="submit" className="uni-quick-submit-btn">
                                    <Plus size={14} />
                                    <span>Create Task</span>
                                </button>
                            )}
                        </div>
                    </form>

                    <div className="uni-filter-row">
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
                                onClick={() => setOpenFilterMenu((p) => (p === 'subject' ? null : 'subject'))}
                                aria-expanded={openFilterMenu === 'subject'}
                            >
                                <BookOpen size={12} />
                                <span>{filterSubject === 'All Subjects' ? 'All Subjects' : shortSubjectLabel(filterSubject)}</span>
                                <ChevronDown size={12} />
                            </button>
                            {openFilterMenu === 'subject' && (
                                <div className="filter-dropdown-menu">
                                    {['All Subjects', ...uniSubjects].map((sub) => (
                                        <button
                                            key={sub}
                                            type="button"
                                            className={`filter-dropdown-pill ${filterSubject === sub ? 'active' : ''}`}
                                            onClick={() => {
                                                setFilterSubject(sub);
                                                setOpenFilterMenu(null);
                                            }}
                                        >
                                            {sub !== 'All Subjects' && (
                                                <span
                                                    className="cal-task-dot"
                                                    style={{ backgroundColor: subjectColorMap.get(sub) || getSubjectColor(sub, uniSubjects) }}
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
                                onClick={() => setOpenFilterMenu((p) => (p === 'nature' ? null : 'nature'))}
                                aria-expanded={openFilterMenu === 'nature'}
                            >
                                <Tag size={12} />
                                <span>{activeNatureFilterObj.label}</span>
                                <ChevronDown size={12} />
                            </button>
                            {openFilterMenu === 'nature' && (
                                <div className="filter-dropdown-menu">
                                    <button
                                        type="button"
                                        className={`filter-dropdown-pill ${filterNature === 'All' ? 'active' : ''}`}
                                        onClick={() => {
                                            setFilterNature('All');
                                            setOpenFilterMenu(null);
                                        }}
                                    >
                                        <ListTodo size={12} />
                                        <span>All Types</span>
                                    </button>
                                    {uniNatures.map((option) => {
                                        const IconComp = getNatureIcon(option.iconName);
                                        return (
                                            <button
                                                key={option.value}
                                                type="button"
                                                className={`filter-dropdown-pill ${filterNature === option.value ? 'active' : ''}`}
                                                onClick={() => {
                                                    setFilterNature(option.value);
                                                    setOpenFilterMenu(null);
                                                }}
                                            >
                                                <IconComp size={12} />
                                                <span>{option.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        <div className="collapsible-filter-wrapper">
                            <button
                                type="button"
                                className={`collapsible-filter-trigger ${filterPriority !== 'All Priorities' ? 'has-selection' : ''}`}
                                onClick={() => setOpenFilterMenu((p) => (p === 'priority' ? null : 'priority'))}
                                aria-expanded={openFilterMenu === 'priority'}
                            >
                                <Flag size={12} />
                                <span>{activePriorityFilterObj.label}</span>
                                <ChevronDown size={12} />
                            </button>
                            {openFilterMenu === 'priority' && (
                                <div className="filter-dropdown-menu">
                                    <button
                                        type="button"
                                        className={`filter-dropdown-pill ${filterPriority === 'All Priorities' ? 'active' : ''}`}
                                        onClick={() => {
                                            setFilterPriority('All Priorities');
                                            setOpenFilterMenu(null);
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
                                                setOpenFilterMenu(null);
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
                                onClick={() => setOpenFilterMenu((p) => (p === 'date' ? null : 'date'))}
                                aria-expanded={openFilterMenu === 'date'}
                            >
                                <Calendar size={12} />
                                <span>{activeDateFilterObj.label}</span>
                                <ChevronDown size={12} />
                            </button>
                            {openFilterMenu === 'date' && (
                                <div className="filter-dropdown-menu">
                                    {DEADLINE_FILTER_OPTIONS.map((opt) => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            className={`filter-dropdown-pill ${filterDate === opt.value ? 'active' : ''}`}
                                            onClick={() => {
                                                setFilterDate(opt.value);
                                                setOpenFilterMenu(null);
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
                                onClick={() => setOpenFilterMenu((p) => (p === 'sort' ? null : 'sort'))}
                                aria-expanded={openFilterMenu === 'sort'}
                            >
                                <ArrowUpDown size={12} />
                                <span>{activeSortObj.label}</span>
                                <ChevronDown size={12} />
                            </button>
                            {openFilterMenu === 'sort' && (
                                <div className="filter-dropdown-menu">
                                    {SORT_OPTIONS.map((opt) => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            className={`filter-dropdown-pill ${sortBy === opt.value ? 'active' : ''}`}
                                            onClick={() => {
                                                setSortBy(opt.value);
                                                setOpenFilterMenu(null);
                                            }}
                                        >
                                            <span>{opt.label}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {(hasActiveFilters || sortBy !== 'deadline_asc') && (
                            <button
                                type="button"
                                className="collapsible-filter-trigger clear-filters-btn"
                                onClick={handleResetAllFilters}
                            >
                                <RotateCcw size={12} />
                                <span>Reset Filters</span>
                            </button>
                        )}
                    </div>

                    <div
                        ref={tasksScrollRef}
                        className={`tasks-scroll-container ${hasTasksScrollbar ? 'has-scrollbar' : 'no-scrollbar'}`}
                    >
                        {isGroupedView ? (
                            subjectGroups.length === 0 ? (
                                <div className="empty-tasks-container">
                                    <p className="empty-tasks-text">
                                        No subjects or tasks match the selected week filter.
                                    </p>
                                    <button
                                        type="button"
                                        className="empty-add-task-btn"
                                        onClick={handleResetAllFilters}
                                    >
                                        <RotateCcw size={13} />
                                        <span>Reset Filters</span>
                                    </button>
                                </div>
                            ) : (
                                <div className={`subject-parent-grid cols-${computedTaskColumns}`}>
                                    {groupedColumns.map((colGroups, colIdx) => (
                                        <div key={`subj-col-${colIdx}`} className="subject-column-stack">
                                            {colGroups.map((group) => {
                                                const nearestDaysLeft = group.nearestTask?.daysLeft ?? null;
                                                const nearestReminder = group.nearestTask?.reminderText || '';
                                                const nearestOverdue = nearestDaysLeft !== null && nearestDaysLeft < 0;

                                                return (
                                                    <div
                                                        key={group.subject}
                                                        className="subject-parent-card"
                                                        style={{
                                                            borderLeftColor: group.color,
                                                            '--subject-color': group.color
                                                        }}
                                                    >
                                                        <div className="subject-parent-header">
                                                            <div className="subject-parent-title-wrap">
                                                                <span className="task-subject-badge subject-parent-badge">
                                                                    <span
                                                                        className="cal-task-dot"
                                                                        style={{ backgroundColor: group.color }}
                                                                    />
                                                                    <span>{group.subject}</span>
                                                                </span>
                                                                <span className="subject-parent-count">
                                                                    {group.tasks.length} {group.tasks.length === 1 ? 'task' : 'tasks'}
                                                                </span>
                                                            </div>

                                                            <div className="subject-parent-nearest-due">
                                                                {group.nearestTask ? (
                                                                    <>
                                                                        <span className="subject-nearest-label">Nearest Due</span>
                                                                        <span className={`subject-nearest-value ${nearestOverdue ? 'is-overdue' : ''}`}>
                                                                            {group.nearestTask.date || todayStr}
                                                                            {nearestReminder ? ` · ${nearestReminder}` : ''}
                                                                        </span>
                                                                    </>
                                                                ) : (
                                                                    <span className="subject-nearest-empty">No tasks</span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {group.tasks.length > 0 && (
                                                            <div className="subject-children-ledger">
                                                                {group.tasks.map((task) => {
                                                                    const matchedNature = natureMap.get(task.badge);
                                                                    const natureLabel = matchedNature ? matchedNature.label : capitalize(task.badge);
                                                                    const taskPriorityVal = task.effectivePriority || 'medium';
                                                                    const matchedPriority = priorityMap.get(taskPriorityVal);
                                                                    const priorityLabel = matchedPriority ? matchedPriority.label : capitalize(taskPriorityVal);
                                                                    const isRevealed = revealedTaskIds.includes(task.id);
                                                                    const isEditingThis = editingUniTaskId === task.id;
                                                                    const isMenuOpen = openCardMenuId === task.id;
                                                                    const dueDisplay = task.date || todayStr;
                                                                    const reminderSuffix = task.reminderText ? ` (${task.reminderText})` : '';
                                                                    const isOverdue = task.daysLeft !== null && task.daysLeft < 0;

                                                                    return (
                                                                        <div
                                                                            key={task.id}
                                                                            className={`subject-child-row ${isRevealed ? 'is-revealed' : ''} ${isEditingThis ? 'is-editing' : ''} ${isMenuOpen ? 'is-menu-open' : ''}`}
                                                                            draggable={!isEditingThis}
                                                                            onDragStart={(event) => {
                                                                                if (isEditingThis) {
                                                                                    event.preventDefault();
                                                                                    return;
                                                                                }
                                                                                event.dataTransfer.setData('text/plain', task.id.toString());
                                                                                event.dataTransfer.effectAllowed = 'move';
                                                                                if (onDragStart) onDragStart();
                                                                            }}
                                                                            onDragEnd={() => {
                                                                                if (onDragEnd) onDragEnd();
                                                                            }}
                                                                        >
                                                                            <div className="subject-child-main-line">
                                                                                <button
                                                                                    type="button"
                                                                                    className={`subject-nature-trigger ${isRevealed ? 'is-open' : ''}`}
                                                                                    onClick={() => toggleRevealTaskTitle(task.id)}
                                                                                    aria-expanded={isRevealed}
                                                                                >
                                                                                    <span className="subject-nature-name">{natureLabel}</span>
                                                                                    <span className={`quiet-priority-label ${getQuietPriorityTone(taskPriorityVal)}`}>
                                                                                        {task.priorityLocked && <Lock size={9} />}
                                                                                        <span>{priorityLabel}</span>
                                                                                    </span>
                                                                                    <ChevronDown
                                                                                        size={14}
                                                                                        strokeWidth={2.2}
                                                                                        className={`subject-badge-chevron ${isRevealed ? 'rotated' : ''}`}
                                                                                    />
                                                                                </button>

                                                                                <div className="task-card-menu-wrap">
                                                                                    <button
                                                                                        type="button"
                                                                                        className="task-card-menu-trigger"
                                                                                        aria-label="Task actions"
                                                                                        onClick={(e) => {
                                                                                            e.stopPropagation();
                                                                                            if (!isRevealed) {
                                                                                                toggleRevealTaskTitle(task.id);
                                                                                            }
                                                                                            setOpenCardMenuId((prev) => (prev === task.id ? null : task.id));
                                                                                        }}
                                                                                    >
                                                                                        <MoreVertical size={13} />
                                                                                    </button>

                                                                                    {isMenuOpen && (
                                                                                        <div className="task-card-action-menu">
                                                                                            <button
                                                                                                type="button"
                                                                                                className="task-card-menu-item done"
                                                                                                onClick={(e) => {
                                                                                                    setOpenCardMenuId(null);
                                                                                                    onMarkDone(task, e);
                                                                                                }}
                                                                                            >
                                                                                                <Check size={13} />
                                                                                                <span>Mark Completed</span>
                                                                                            </button>

                                                                                            <button
                                                                                                type="button"
                                                                                                className="task-card-menu-item edit"
                                                                                                onClick={() => handleStartUniInlineEdit(task)}
                                                                                            >
                                                                                                <Edit3 size={13} />
                                                                                                <span>Edit Task</span>
                                                                                            </button>

                                                                                            <button
                                                                                                type="button"
                                                                                                className="task-card-menu-item clone"
                                                                                                onClick={() => handleDuplicateTask(task)}
                                                                                            >
                                                                                                <Copy size={13} />
                                                                                                <span>Duplicate Task</span>
                                                                                            </button>

                                                                                            <button
                                                                                                type="button"
                                                                                                className="task-card-menu-item delete"
                                                                                                onClick={() => handleDeleteTask(task.id)}
                                                                                            >
                                                                                                <Trash2 size={13} />
                                                                                                <span>Delete Task</span>
                                                                                            </button>
                                                                                        </div>
                                                                                    )}
                                                                                </div>
                                                                            </div>

                                                                            {isRevealed && (
                                                                                <div className="subject-child-revealed-box animate-soft-reveal">
                                                                                    {isEditingThis ? (
                                                                                        <>
                                                                                            <div className="subject-edit-params-row">
                                                                                                <div className="uni-quick-chip-wrap">
                                                                                                    <button
                                                                                                        type="button"
                                                                                                        className="uni-quick-chip"
                                                                                                        onClick={() =>
                                                                                                            setOpenEditPicker((prev) => (prev === 'subject' ? null : 'subject'))
                                                                                                        }
                                                                                                    >
                                                                                                        <BookOpen size={11} />
                                                                                                        <span>{shortSubjectLabel(editUniDraft.subject)}</span>
                                                                                                        <ChevronDown size={10} />
                                                                                                    </button>

                                                                                                    {openEditPicker === 'subject' && (
                                                                                                        <div className="uni-quick-popover">
                                                                                                            <div className="uni-quick-popover-title">Subject</div>
                                                                                                            {uniSubjects.map((sub) => (
                                                                                                                <button
                                                                                                                    key={sub}
                                                                                                                    type="button"
                                                                                                                    className={`uni-quick-popover-item ${editUniDraft.subject === sub ? 'active' : ''}`}
                                                                                                                    onClick={() => {
                                                                                                                        setEditUniDraft((prev) => ({ ...prev, subject: sub }));
                                                                                                                        setOpenEditPicker(null);
                                                                                                                    }}
                                                                                                                >
                                                                                                                    <span
                                                                                                                        className="cal-task-dot"
                                                                                                                        style={{
                                                                                                                            backgroundColor:
                                                                                                                                subjectColorMap.get(sub) ||
                                                                                                                                getSubjectColor(sub, uniSubjects)
                                                                                                                        }}
                                                                                                                    />
                                                                                                                    <span>{sub}</span>
                                                                                                                </button>
                                                                                                            ))}
                                                                                                        </div>
                                                                                                    )}
                                                                                                </div>

                                                                                                <div className="uni-quick-chip-wrap">
                                                                                                    <button
                                                                                                        type="button"
                                                                                                        className="uni-quick-chip"
                                                                                                        onClick={() =>
                                                                                                            setOpenEditPicker((prev) => (prev === 'nature' ? null : 'nature'))
                                                                                                        }
                                                                                                    >
                                                                                                        <Tag size={11} />
                                                                                                        <span>
                                                                                                            {natureMap.get(editUniDraft.badge)?.label ||
                                                                                                                capitalize(editUniDraft.badge)}
                                                                                                        </span>
                                                                                                        <ChevronDown size={10} />
                                                                                                    </button>

                                                                                                    {openEditPicker === 'nature' && (
                                                                                                        <div className="uni-quick-popover right-aligned">
                                                                                                            <div className="uni-quick-popover-title">Task Type</div>
                                                                                                            {uniNatures.map((opt) => {
                                                                                                                const IconComp = getNatureIcon(opt.iconName);
                                                                                                                return (
                                                                                                                    <button
                                                                                                                        key={opt.value}
                                                                                                                        type="button"
                                                                                                                        className={`uni-quick-popover-item ${editUniDraft.badge === opt.value ? 'active' : ''}`}
                                                                                                                        onClick={() => {
                                                                                                                            setEditUniDraft((prev) => ({ ...prev, badge: opt.value }));
                                                                                                                            setOpenEditPicker(null);
                                                                                                                        }}
                                                                                                                    >
                                                                                                                        <IconComp size={12} />
                                                                                                                        <span>{opt.label}</span>
                                                                                                                    </button>
                                                                                                                );
                                                                                                            })}
                                                                                                        </div>
                                                                                                    )}
                                                                                                </div>

                                                                                                <div className="uni-quick-chip-wrap">
                                                                                                    <button
                                                                                                        type="button"
                                                                                                        className="uni-quick-chip date-chip"
                                                                                                        onClick={handleToggleEditDatePicker}
                                                                                                    >
                                                                                                        <Calendar size={11} />
                                                                                                        <span>{editUniDraft.date || todayStr}</span>
                                                                                                        <ChevronDown size={10} />
                                                                                                    </button>

                                                                                                    {openEditPicker === 'date' && (
                                                                                                        <MiniCalendarPicker
                                                                                                            selectedDateStr={editUniDraft.date}
                                                                                                            dropUp={editCalendarPos.dropUp}
                                                                                                            leftOffset={editCalendarPos.leftOffset}
                                                                                                            onSelectDate={(formattedDate) => {
                                                                                                                setEditUniDraft((prev) => ({
                                                                                                                    ...prev,
                                                                                                                    date: formattedDate,
                                                                                                                    priority: prev.priorityLocked
                                                                                                                        ? prev.priority
                                                                                                                        : computeDynamicPriority({ date: formattedDate }, uniPriorities)
                                                                                                                }));
                                                                                                            }}
                                                                                                            onClose={() => {
                                                                                                                setOpenEditPicker(null);
                                                                                                                setEditCalendarPos({ dropUp: false, leftOffset: null });
                                                                                                            }}
                                                                                                        />
                                                                                                    )}
                                                                                                </div>

                                                                                                <div className="uni-quick-chip-wrap">
                                                                                                    <button
                                                                                                        type="button"
                                                                                                        className={`quiet-priority-label ${getQuietPriorityTone(editUniDraft.priority)}`}
                                                                                                        onClick={() =>
                                                                                                            setOpenEditPicker((prev) => (prev === 'priority' ? null : 'priority'))
                                                                                                        }
                                                                                                    >
                                                                                                        {editUniDraft.priorityLocked && <Lock size={9} />}
                                                                                                        <span>
                                                                                                            {priorityMap.get(editUniDraft.priority)?.label ||
                                                                                                                capitalize(editUniDraft.priority || 'medium')}
                                                                                                        </span>
                                                                                                        <ChevronDown size={10} />
                                                                                                    </button>

                                                                                                    {openEditPicker === 'priority' && (
                                                                                                        <div className="uni-quick-popover right-aligned">
                                                                                                            <div className="uni-quick-popover-title">Priority</div>
                                                                                                            <button
                                                                                                                type="button"
                                                                                                                className={`uni-quick-popover-item ${!editUniDraft.priorityLocked ? 'active' : ''}`}
                                                                                                                onClick={() => {
                                                                                                                    setEditUniDraft((prev) => ({
                                                                                                                        ...prev,
                                                                                                                        priorityLocked: false,
                                                                                                                        priority: computeDynamicPriority({ date: prev.date }, uniPriorities)
                                                                                                                    }));
                                                                                                                    setOpenEditPicker(null);
                                                                                                                }}
                                                                                                            >
                                                                                                                <span>Auto from Due Date</span>
                                                                                                            </button>
                                                                                                            {uniPriorities.map((opt) => (
                                                                                                                <button
                                                                                                                    key={opt.value}
                                                                                                                    type="button"
                                                                                                                    className={`uni-quick-popover-item ${editUniDraft.priorityLocked && editUniDraft.priority === opt.value ? 'active' : ''}`}
                                                                                                                    onClick={() => {
                                                                                                                        setEditUniDraft((prev) => ({
                                                                                                                            ...prev,
                                                                                                                            priority: opt.value,
                                                                                                                            priorityLocked: true
                                                                                                                        }));
                                                                                                                        setOpenEditPicker(null);
                                                                                                                    }}
                                                                                                                >
                                                                                                                    <span>{opt.label}</span>
                                                                                                                </button>
                                                                                                            ))}
                                                                                                        </div>
                                                                                                    )}
                                                                                                </div>
                                                                                            </div>

                                                                                            <textarea
                                                                                                ref={editUniTitleRef}
                                                                                                rows={2}
                                                                                                value={editUniDraft.title}
                                                                                                onChange={(e) => {
                                                                                                    setEditUniDraft((prev) => ({ ...prev, title: e.target.value }));
                                                                                                    autoResizeTextarea(e.target);
                                                                                                }}
                                                                                                onKeyDown={(e) => {
                                                                                                    if (e.key === 'Enter' && !e.shiftKey) {
                                                                                                        e.preventDefault();
                                                                                                        handleSaveUniInlineEdit(task.id);
                                                                                                    } else if (e.key === 'Escape') {
                                                                                                        e.preventDefault();
                                                                                                        handleCancelUniInlineEdit();
                                                                                                    }
                                                                                                }}
                                                                                                className="task-title task-inline-textarea"
                                                                                                placeholder="Task title..."
                                                                                            />
                                                                                            <div className="task-inline-actions">
                                                                                                <button
                                                                                                    type="button"
                                                                                                    className="stoic-action-btn done-btn"
                                                                                                    onClick={() => handleSaveUniInlineEdit(task.id)}
                                                                                                >
                                                                                                    Save Changes
                                                                                                </button>
                                                                                                <button
                                                                                                    type="button"
                                                                                                    className="stoic-action-btn delete-btn"
                                                                                                    onClick={handleCancelUniInlineEdit}
                                                                                                >
                                                                                                    Cancel Edit
                                                                                                </button>
                                                                                            </div>
                                                                                        </>
                                                                                    ) : (
                                                                                        <>
                                                                                            <span className="subject-revealed-eyebrow">Task Title</span>
                                                                                            <div className="subject-revealed-title">
                                                                                                {task.title}
                                                                                            </div>
                                                                                            <div className="subject-revealed-due-line">
                                                                                                <span className="subject-revealed-due-label">Due Date:</span>
                                                                                                <span className={`subject-child-due-tag ${isOverdue ? 'is-overdue' : ''}`}>
                                                                                                    {dueDisplay}{reminderSuffix}
                                                                                                </span>
                                                                                            </div>
                                                                                        </>
                                                                                    )}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ))}
                                </div>
                            )
                        ) : filteredAndSortedTasks.length === 0 ? (
                            <div className="empty-tasks-container">
                                <p className="empty-tasks-text">
                                    {tasks.length === 0
                                        ? 'No tasks yet. Type above to add your first university task.'
                                        : `0 of ${tasks.length} tasks match your current search or filter.`}
                                </p>

                                {tasks.length === 0 ? (
                                    <button
                                        type="button"
                                        className="empty-add-task-btn"
                                        onClick={() => quickInputRef.current?.focus()}
                                    >
                                        <Plus size={15} />
                                        <span>Focus Task Input</span>
                                    </button>
                                ) : (
                                    hasActiveFilters && (
                                        <button
                                            type="button"
                                            className="empty-add-task-btn"
                                            onClick={handleResetAllFilters}
                                        >
                                            <RotateCcw size={13} />
                                            <span>Reset Filters</span>
                                        </button>
                                    )
                                )}
                            </div>
                        ) : (
                            <div className={`tasks-grid-wrapped cols-${computedTaskColumns}`}>
                                {filteredAndSortedTasks.map((task) => {
                                    const matchedNature = natureMap.get(task.badge);
                                    const displayBadgeLabel = matchedNature ? matchedNature.label : capitalize(task.badge);

                                    const taskPriorityVal = task.effectivePriority || 'medium';
                                    const matchedPriority = priorityMap.get(taskPriorityVal);
                                    const displayPriorityLabel = matchedPriority ? matchedPriority.label : capitalize(taskPriorityVal);

                                    const isEditingThis = editingUniTaskId === task.id;
                                    const isMenuOpen = openCardMenuId === task.id;
                                    const subjectChoices = uniSubjects.includes(task.subject)
                                        ? uniSubjects
                                        : (task.subject ? [task.subject, ...uniSubjects] : uniSubjects);
                                    const editNatureLabel =
                                        natureMap.get(editUniDraft.badge)?.label ||
                                        capitalize(editUniDraft.badge);

                                    const editPriorityObj =
                                        priorityMap.get(editUniDraft.priority) || {
                                            label: capitalize(editUniDraft.priority || 'medium'),
                                            value: editUniDraft.priority || 'medium'
                                        };

                                    const dueDisplay = task.date || todayStr;
                                    const reminderSuffix = task.reminderText ? ` (${task.reminderText})` : '';
                                    const isOverdue = task.daysLeft !== null && task.daysLeft < 0;

                                    const activeSubject = isEditingThis ? editUniDraft.subject : task.subject;
                                    const subjectColor =
                                        subjectColorMap.get(activeSubject) ||
                                        getSubjectColor(activeSubject, uniSubjects);

                                    return (
                                        <div
                                            key={task.id}
                                            className={`task-item-card stoic-focus-card ${isEditingThis ? 'is-inline-editing' : ''} ${isMenuOpen ? 'is-menu-open' : ''}`}
                                            style={{
                                                borderLeftColor: subjectColor,
                                                '--subject-color': subjectColor
                                            }}
                                            draggable={!isEditingThis}
                                            onDragStart={(event) => {
                                                if (isEditingThis) return;
                                                event.dataTransfer.setData('text/plain', task.id.toString());
                                                event.dataTransfer.effectAllowed = 'move';
                                                if (onDragStart) onDragStart();
                                            }}
                                            onDragEnd={() => {
                                                if (onDragEnd) onDragEnd();
                                            }}
                                        >
                                            {isEditingThis ? (
                                                <>
                                                    <div className="task-item-top">
                                                        <div className="uni-quick-chip-wrap">
                                                            <button
                                                                type="button"
                                                                className="task-subject-badge"
                                                                onClick={() =>
                                                                    setOpenEditPicker((prev) => (prev === 'subject' ? null : 'subject'))
                                                                }
                                                            >
                                                                <span
                                                                    className="cal-task-dot"
                                                                    style={{ backgroundColor: subjectColor }}
                                                                />
                                                                <span>{editUniDraft.subject}</span>
                                                                <ChevronDown size={11} />
                                                            </button>

                                                            {openEditPicker === 'subject' && (
                                                                <div className="uni-quick-popover">
                                                                    <div className="uni-quick-popover-title">Subject</div>
                                                                    {subjectChoices.map((sub) => (
                                                                        <button
                                                                            key={sub}
                                                                            type="button"
                                                                            className={`uni-quick-popover-item ${editUniDraft.subject === sub ? 'active' : ''}`}
                                                                            onClick={() => {
                                                                                setEditUniDraft((prev) => ({ ...prev, subject: sub }));
                                                                                setOpenEditPicker(null);
                                                                            }}
                                                                        >
                                                                            <span
                                                                                className="cal-task-dot"
                                                                                style={{
                                                                                    backgroundColor:
                                                                                        subjectColorMap.get(sub) ||
                                                                                        getSubjectColor(sub, uniSubjects)
                                                                                }}
                                                                            />
                                                                            <span>{sub}</span>
                                                                        </button>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="task-top-meta">
                                                            <div className="uni-quick-chip-wrap">
                                                                <button
                                                                    type="button"
                                                                    className="task-type-label"
                                                                    onClick={() =>
                                                                        setOpenEditPicker((prev) => (prev === 'nature' ? null : 'nature'))
                                                                    }
                                                                >
                                                                    <span>{editNatureLabel}</span>
                                                                    <ChevronDown size={10} />
                                                                </button>

                                                                {openEditPicker === 'nature' && (
                                                                    <div className="uni-quick-popover right-aligned">
                                                                        <div className="uni-quick-popover-title">Task Type</div>
                                                                        {uniNatures.map((opt) => {
                                                                            const IconComp = getNatureIcon(opt.iconName);
                                                                            return (
                                                                                <button
                                                                                    key={opt.value}
                                                                                    type="button"
                                                                                    className={`uni-quick-popover-item ${editUniDraft.badge === opt.value ? 'active' : ''}`}
                                                                                    onClick={() => {
                                                                                        setEditUniDraft((prev) => ({ ...prev, badge: opt.value }));
                                                                                        setOpenEditPicker(null);
                                                                                    }}
                                                                                >
                                                                                    <IconComp size={12} />
                                                                                    <span>{opt.label}</span>
                                                                                </button>
                                                                            );
                                                                        })}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="task-details-box">
                                                        <textarea
                                                            ref={editUniTitleRef}
                                                            rows={2}
                                                            value={editUniDraft.title}
                                                            onChange={(e) => {
                                                                setEditUniDraft((prev) => ({ ...prev, title: e.target.value }));
                                                                autoResizeTextarea(e.target);
                                                            }}
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                                    e.preventDefault();
                                                                    handleSaveUniInlineEdit(task.id);
                                                                } else if (e.key === 'Escape') {
                                                                    e.preventDefault();
                                                                    handleCancelUniInlineEdit();
                                                                }
                                                            }}
                                                            className="task-title task-inline-textarea"
                                                            placeholder="Task title..."
                                                        />

                                                        <div className="task-meta-footer">
                                                            <div className="uni-quick-chip-wrap">
                                                                <button
                                                                    type="button"
                                                                    className="uni-quick-chip date-chip"
                                                                    onClick={handleToggleEditDatePicker}
                                                                >
                                                                    <Calendar size={11} />
                                                                    <span>{editUniDraft.date || todayStr}</span>
                                                                    <ChevronDown size={10} />
                                                                </button>

                                                                {openEditPicker === 'date' && (
                                                                    <MiniCalendarPicker
                                                                        selectedDateStr={editUniDraft.date}
                                                                        dropUp={editCalendarPos.dropUp}
                                                                        leftOffset={editCalendarPos.leftOffset}
                                                                        onSelectDate={(formattedDate) => {
                                                                            setEditUniDraft((prev) => ({
                                                                                ...prev,
                                                                                date: formattedDate,
                                                                                priority: prev.priorityLocked
                                                                                    ? prev.priority
                                                                                    : computeDynamicPriority({ date: formattedDate }, uniPriorities)
                                                                            }));
                                                                        }}
                                                                        onClose={() => {
                                                                            setOpenEditPicker(null);
                                                                            setEditCalendarPos({ dropUp: false, leftOffset: null });
                                                                        }}
                                                                    />
                                                                )}
                                                            </div>

                                                            <div className="uni-quick-chip-wrap">
                                                                <button
                                                                    type="button"
                                                                    className={`quiet-priority-label ${getQuietPriorityTone(editPriorityObj.value)}`}
                                                                    onClick={() =>
                                                                        setOpenEditPicker((prev) => (prev === 'priority' ? null : 'priority'))
                                                                    }
                                                                >
                                                                    <span>{editPriorityObj.label}</span>
                                                                    <ChevronDown size={10} />
                                                                </button>

                                                                {openEditPicker === 'priority' && (
                                                                    <div className="uni-quick-popover right-aligned">
                                                                        <div className="uni-quick-popover-title">Priority</div>
                                                                        <button
                                                                            type="button"
                                                                            className={`uni-quick-popover-item ${!editUniDraft.priorityLocked ? 'active' : ''}`}
                                                                            onClick={() => {
                                                                                setEditUniDraft((prev) => ({
                                                                                    ...prev,
                                                                                    priorityLocked: false,
                                                                                    priority: computeDynamicPriority({ date: prev.date }, uniPriorities)
                                                                                }));
                                                                                setOpenEditPicker(null);
                                                                            }}
                                                                        >
                                                                            <span>Auto from Due Date</span>
                                                                        </button>
                                                                        {uniPriorities.map((opt) => (
                                                                            <button
                                                                                key={opt.value}
                                                                                type="button"
                                                                                className={`uni-quick-popover-item ${editUniDraft.priorityLocked && editUniDraft.priority === opt.value ? 'active' : ''}`}
                                                                                onClick={() => {
                                                                                    setEditUniDraft((prev) => ({
                                                                                        ...prev,
                                                                                        priority: opt.value,
                                                                                        priorityLocked: true
                                                                                    }));
                                                                                    setOpenEditPicker(null);
                                                                                }}
                                                                            >
                                                                                <span>{opt.label}</span>
                                                                            </button>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="task-inline-actions">
                                                            <button
                                                                type="button"
                                                                className="stoic-action-btn done-btn"
                                                                onClick={() => handleSaveUniInlineEdit(task.id)}
                                                            >
                                                                Save Changes
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="stoic-action-btn delete-btn"
                                                                onClick={handleCancelUniInlineEdit}
                                                            >
                                                                Cancel Edit
                                                            </button>
                                                        </div>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="task-item-top">
                                                        <span className="task-subject-badge">
                                                            <span
                                                                className="cal-task-dot"
                                                                style={{ backgroundColor: subjectColor }}
                                                            />
                                                            <span>{task.subject}</span>
                                                        </span>
                                                        <div className="task-top-meta">
                                                            <span className="task-type-label">
                                                                {displayBadgeLabel}
                                                            </span>

                                                            <div className="task-card-menu-wrap">
                                                                <button
                                                                    type="button"
                                                                    className="task-card-menu-trigger"
                                                                    aria-label="Task actions"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setOpenCardMenuId((prev) => (prev === task.id ? null : task.id));
                                                                    }}
                                                                >
                                                                    <MoreVertical size={14} />
                                                                </button>

                                                                {isMenuOpen && (
                                                                    <div className="task-card-action-menu">
                                                                        <button
                                                                            type="button"
                                                                            className="task-card-menu-item done"
                                                                            onClick={(e) => {
                                                                                setOpenCardMenuId(null);
                                                                                onMarkDone(task, e);
                                                                            }}
                                                                        >
                                                                            <Check size={13} />
                                                                            <span>Mark Completed</span>
                                                                        </button>

                                                                        <button
                                                                            type="button"
                                                                            className="task-card-menu-item edit"
                                                                            onClick={() => handleStartUniInlineEdit(task)}
                                                                        >
                                                                            <Edit3 size={13} />
                                                                            <span>Edit Task</span>
                                                                        </button>

                                                                        <button
                                                                            type="button"
                                                                            className="task-card-menu-item clone"
                                                                            onClick={() => handleDuplicateTask(task)}
                                                                        >
                                                                            <Copy size={13} />
                                                                            <span>Duplicate Task</span>
                                                                        </button>

                                                                        <button
                                                                            type="button"
                                                                            className="task-card-menu-item delete"
                                                                            onClick={() => handleDeleteTask(task.id)}
                                                                        >
                                                                            <Trash2 size={13} />
                                                                            <span>Delete Task</span>
                                                                        </button>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="task-details-box">
                                                        <div className="task-title">
                                                            {task.title}
                                                        </div>

                                                        <div className="task-calm-meta-row">
                                                            <span className={`task-calm-deadline ${isOverdue ? 'is-overdue' : ''}`}>
                                                                Due {dueDisplay}{reminderSuffix}
                                                            </span>

                                                            <span
                                                                className={`quiet-priority-label ${getQuietPriorityTone(taskPriorityVal)}`}
                                                                title={task.priorityLocked ? 'Locked priority' : 'Automatic priority from due date'}
                                                            >
                                                                {task.priorityLocked && <Lock size={10} />}
                                                                <span>{displayPriorityLabel}</span>
                                                            </span>
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </section>

                <aside
                    className={`daily-routine-right-30 ${isRoutineCollapsed ? 'is-collapsed' : ''}`}
                    aria-hidden={isRoutineCollapsed}
                >
                    <div className="daily-routine-panel-inner">
                        <GoogleTasksManager
                            ref={googleTasksRef}
                            routineTasks={routineTasks}
                            setRoutineTasks={setRoutineTasks}
                            triggerDeleteConfirmation={triggerDeleteConfirmation}
                        />
                    </div>
                </aside>
            </div>

            {/* Bottom-Fixed Apple-Style Horizontally Scrollable 7-Day Dock + Soft Drawer */}
            <div className="week-dock-shell" aria-label="7-day week dock">
                {activeDrawerDay && (
                    <div className="week-dock-soft-drawer animate-soft-reveal" role="dialog" aria-label={`Tasks for ${activeDrawerDay.formattedDate}`}>
                        <div className="week-dock-drawer-header">
                            <div>
                                <div className="week-dock-drawer-title">
                                    {activeDrawerDay.weekdayShort}, {activeDrawerDay.formattedDate}
                                </div>
                                <div className="week-dock-drawer-sub">
                                    {activeDrawerDay.dayTasks.length} {activeDrawerDay.dayTasks.length === 1 ? 'task' : 'tasks'} scheduled
                                </div>
                            </div>

                            <div className="week-dock-drawer-actions">
                                <button
                                    type="button"
                                    className="week-dock-apply-btn"
                                    onClick={() => handleApplyDockFilter(dockWeekOffset, activeDrawerDay.isoKey)}
                                >
                                    <span>Filter Day on Board</span>
                                </button>
                                <button
                                    type="button"
                                    className="week-dock-drawer-close"
                                    onClick={() => setDockDrawerDayIso(null)}
                                    aria-label="Close day drawer"
                                >
                                    <X size={13} />
                                </button>
                            </div>
                        </div>

                        <div className="week-dock-drawer-list">
                            {activeDrawerDay.dayTasks.length === 0 ? (
                                <div className="week-dock-drawer-empty">No university tasks due on this day.</div>
                            ) : (
                                activeDrawerDay.dayTasks.map((dt) => (
                                    <div key={dt.id} className="week-dock-drawer-item">
                                        <span
                                            className="cal-task-dot"
                                            style={{ backgroundColor: subjectColorMap.get(dt.subject) || getSubjectColor(dt.subject, uniSubjects) }}
                                        />
                                        <span className="week-dock-drawer-subj">{shortSubjectLabel(dt.subject)}</span>
                                        <span className="week-dock-drawer-item-title">{dt.title}</span>
                                        <button
                                            type="button"
                                            className="week-dock-drawer-done-btn"
                                            onClick={(e) => onMarkDone(dt, e)}
                                            aria-label={`Mark ${dt.title} completed`}
                                        >
                                            <Check size={12} />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                <div className="apple-week-dock">
                    <div className="apple-week-switcher" role="group" aria-label="Week window">
                        <button
                            type="button"
                            className={`apple-week-switch-btn ${dockWeekOffset === 0 ? 'active' : ''}`}
                            onClick={() => {
                                setDockWeekOffset(0);
                                setDockDrawerDayIso(null);
                            }}
                        >
                            <span>This Week</span>
                        </button>
                        <button
                            type="button"
                            className={`apple-week-switch-btn ${dockWeekOffset === 1 ? 'active' : ''}`}
                            onClick={() => {
                                setDockWeekOffset(1);
                                setDockDrawerDayIso(null);
                            }}
                        >
                            <span>Next Week</span>
                        </button>
                    </div>

                    <span className="apple-dock-range">{dockRangeLabel}</span>

                    <div className="apple-dock-days-scroll">
                        <div key={`dock-week-${dockWeekOffset}`} className="apple-dock-days-track animate-soft-reveal">
                            {dockWeekDays.map((day) => {
                                const isDrawerOpenForDay = dockDrawerDayIso === day.isoKey;
                                const isAppliedDay =
                                    dockAppliedFilter &&
                                    dockAppliedFilter.weekOffset === dockWeekOffset &&
                                    dockAppliedFilter.dayIso === day.isoKey;

                                return (
                                    <button
                                        key={day.isoKey}
                                        type="button"
                                        className={`apple-dock-day-item ${day.isToday ? 'is-today' : ''} ${isDrawerOpenForDay ? 'is-drawer-open' : ''} ${isAppliedDay ? 'is-applied' : ''}`}
                                        onClick={() =>
                                            setDockDrawerDayIso((prev) => (prev === day.isoKey ? null : day.isoKey))
                                        }
                                    >
                                        <span className="apple-dock-weekday">{day.weekdayShort}</span>
                                        <span className="apple-dock-daynum">{day.dayNum}</span>
                                        {day.taskCount > 0 && (
                                            <span className="apple-dock-count">{day.taskCount}</span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <button
                        type="button"
                        className={`apple-dock-filter-btn ${dockAppliedFilter && dockAppliedFilter.weekOffset === dockWeekOffset && !dockAppliedFilter.dayIso ? 'is-active' : ''}`}
                        onClick={() => handleApplyDockFilter(dockWeekOffset, null)}
                    >
                        <span>{dockWeekOffset === 1 ? 'Filter Next Week' : 'Filter This Week'}</span>
                    </button>
                </div>
            </div>
        </div>
    );
}