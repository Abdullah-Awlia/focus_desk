import React, { useState, useRef, useEffect } from 'react';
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
    Filter,
    ChevronDown,
    Calendar,
    Tag,
    SlidersHorizontal,
    RotateCcw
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

const DEFAULT_PRIORITY_OPTIONS = [
    { label: 'Now', value: 'now' },
    { label: 'High', value: 'high' },
    { label: 'Medium', value: 'medium' },
    { label: 'Low', value: 'low' }
];

const DEFAULT_SUBJECTS = [
    "App. of Info. & Comm. Tech.",
    "Prog Fundamentals",
    "Applied Physics",
    "Functional English",
    "Pak Studies",
    "Islamic Studies"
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

const DATE_FILTER_OPTIONS = [
    { label: 'All Dates', value: 'all_dates' },
    { label: 'Last Date', value: 'last_date' },
    { label: 'Current Date', value: 'current_date' },
    { label: 'Today to Whole Week', value: 'next_7_days' },
    { label: 'Today to Whole 14 Days Next', value: 'next_14_days' }
];

const formatDisplayDate = (dateObj = new Date()) =>
    dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const autoResizeTextarea = (el) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(Math.max(el.scrollHeight, 36), 140)}px`;
};

const normalizeDateStr = (str) =>
    str ? str.toLowerCase().replace(/,/g, '').replace(/\s+/g, ' ').trim() : '';

const toStartOfDay = (input) => {
    if (!input) return null;
    if (input instanceof Date) {
        if (isNaN(input.getTime())) return null;
        return new Date(input.getFullYear(), input.getMonth(), input.getDate());
    }
    const parsed = new Date(input);
    if (isNaN(parsed.getTime())) return null;
    return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
};

const matchesDateFilter = (taskDateStr, filterMode) => {
    if (!filterMode || filterMode === 'all_dates') return true;
    const taskDay = toStartOfDay(taskDateStr);
    if (!taskDay) return false;

    const todayDay = toStartOfDay(new Date());
    const diffDays = Math.round((taskDay.getTime() - todayDay.getTime()) / 86400000);

    switch (filterMode) {
        case 'last_date':
            return diffDays < 0;
        case 'current_date':
            return diffDays === 0;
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

const getPriorityTagClass = (value) => {
    const clean = String(value || 'medium').toLowerCase();
    if (clean === 'now' || clean === 'high' || clean === 'medium' || clean === 'low') {
        return `priority-tag-${clean}`;
    }
    return 'priority-tag-custom';
};

export default function Dashboard({
    tasks,
    setTasks,
    routineTasks,
    setRoutineTasks,
    onMarkDone,
    onOpenUnifiedModal,
    onEditTask,
    routineFocusSignal,
    triggerDeleteConfirmation,
    onDragStart,
    onDragEnd
}) {
    const [uniSubjects, setUniSubjects] = useState(() => {
        try {
            const saved = localStorage.getItem('focusdesk_uni_subjects');
            return saved ? JSON.parse(saved) : DEFAULT_SUBJECTS;
        } catch {
            return DEFAULT_SUBJECTS;
        }
    });

    const [uniNatures, setUniNatures] = useState(() => {
        try {
            const saved = localStorage.getItem('focusdesk_uni_natures');
            return saved ? JSON.parse(saved) : DEFAULT_NATURE_OPTIONS;
        } catch {
            return DEFAULT_NATURE_OPTIONS;
        }
    });

    const [uniPriorities, setUniPriorities] = useState(() => {
        try {
            const saved = localStorage.getItem('focusdesk_uni_priorities');
            const parsed = saved ? JSON.parse(saved) : null;
            return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PRIORITY_OPTIONS;
        } catch {
            return DEFAULT_PRIORITY_OPTIONS;
        }
    });

    const [routineCategories, setRoutineCategories] = useState(() => {
        try {
            const saved = localStorage.getItem('focusdesk_routine_categories');
            return saved ? JSON.parse(saved) : DEFAULT_ROUTINE_CATEGORIES;
        } catch {
            return DEFAULT_ROUTINE_CATEGORIES;
        }
    });

    const [filterNature, setFilterNature] = useState('All');
    const [filterSubject, setFilterSubject] = useState('All Subjects');
    const [filterPriority, setFilterPriority] = useState('All Priorities');
    const [filterDate, setFilterDate] = useState('all_dates');

    // Hover dropdown states
    const [hoveredFilterMenu, setHoveredFilterMenu] = useState(null); // 'subject' | 'nature' | 'priority' | 'date' | null
    const [hoveredQuickMenu, setHoveredQuickMenu] = useState(null); // 'subject' | 'nature' | 'priority' | 'date' | null

    // Global Taxonomy Tab Drawer state
    const [isTaxonomyDrawerOpen, setIsTaxonomyDrawerOpen] = useState(false);
    const [taxonomyTab, setTaxonomyTab] = useState('university'); // 'university' | 'routine'
    const [newSubjectInput, setNewSubjectInput] = useState('');
    const [newNatureLabel, setNewNatureLabel] = useState('');
    const [newPriorityLabel, setNewPriorityLabel] = useState('');
    const [newRoutineCatInput, setNewRoutineCatInput] = useState('');

    // Inline Quick-Create State (with Date & Priority)
    const [quickTitle, setQuickTitle] = useState('');
    const [quickSubject, setQuickSubject] = useState(() => uniSubjects[0] || 'General');
    const [quickBadge, setQuickBadge] = useState(() => uniNatures[0]?.value || 'assignment');
    const [quickPriority, setQuickPriority] = useState(() => uniPriorities[2]?.value || uniPriorities[0]?.value || 'medium');
    const [quickDate, setQuickDate] = useState(() => formatDisplayDate(new Date()));

    // In-place Task Card Edit State
    const [editingUniTaskId, setEditingUniTaskId] = useState(null);
    const [editUniDraft, setEditUniDraft] = useState({
        title: '',
        subject: '',
        badge: '',
        priority: 'medium',
        date: ''
    });
    const [openEditPicker, setOpenEditPicker] = useState(null); // 'subject' | 'nature' | 'priority' | null

    // Per-card Action Menu State
    const [openCardMenuId, setOpenCardMenuId] = useState(null);

    const googleTasksRef = useRef(null);
    const quickInputRef = useRef(null);
    const editUniTitleRef = useRef(null);

    useEffect(() => {
        if (routineFocusSignal > 0 && googleTasksRef.current) {
            googleTasksRef.current.focusInput();
        }
    }, [routineFocusSignal]);

    useEffect(() => {
        localStorage.setItem('focusdesk_uni_subjects', JSON.stringify(uniSubjects));
        if (filterSubject !== 'All Subjects' && !uniSubjects.includes(filterSubject)) {
            setFilterSubject('All Subjects');
        }
        if (!uniSubjects.includes(quickSubject)) {
            setQuickSubject(uniSubjects[0] || 'General');
        }
    }, [uniSubjects, filterSubject, quickSubject]);

    useEffect(() => {
        localStorage.setItem('focusdesk_uni_natures', JSON.stringify(uniNatures));
        if (filterNature !== 'All' && !uniNatures.some(n => n.value === filterNature)) {
            setFilterNature('All');
        }
        if (!uniNatures.some(n => n.value === quickBadge)) {
            setQuickBadge(uniNatures[0]?.value || 'assignment');
        }
    }, [uniNatures, filterNature, quickBadge]);

    useEffect(() => {
        localStorage.setItem('focusdesk_uni_priorities', JSON.stringify(uniPriorities));
        if (filterPriority !== 'All Priorities' && !uniPriorities.some(p => p.value === filterPriority)) {
            setFilterPriority('All Priorities');
        }
        if (!uniPriorities.some(p => p.value === quickPriority)) {
            setQuickPriority(uniPriorities[2]?.value || uniPriorities[0]?.value || 'medium');
        }
    }, [uniPriorities, filterPriority, quickPriority]);

    useEffect(() => {
        localStorage.setItem('focusdesk_routine_categories', JSON.stringify(routineCategories));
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
        if (filterPriority !== 'All Priorities') {
            setQuickPriority(filterPriority);
        }
    }, [filterPriority]);

    useEffect(() => {
        if (editingUniTaskId !== null && editUniTitleRef.current) {
            const el = editUniTitleRef.current;
            el.focus();
            const len = el.value.length;
            el.setSelectionRange(len, len);
            autoResizeTextarea(el);
        }
    }, [editingUniTaskId]);

    useEffect(() => {
        if (!openEditPicker && openCardMenuId === null) return;

        const handleDocClick = (e) => {
            if (!e.target.closest('.uni-quick-chip-wrap')) {
                setOpenEditPicker(null);
            }
            if (!e.target.closest('.task-card-menu-wrap')) {
                setOpenCardMenuId(null);
            }
        };

        document.addEventListener('mousedown', handleDocClick);
        return () => document.removeEventListener('mousedown', handleDocClick);
    }, [openEditPicker, openCardMenuId]);

    const persistTasks = (updated) => {
        setTasks(updated);
        localStorage.setItem('bs_cs_tasks', JSON.stringify(updated));
    };

    const handleResetAllFilters = () => {
        setFilterSubject('All Subjects');
        setFilterNature('All');
        setFilterPriority('All Priorities');
        setFilterDate('all_dates');
        setHoveredFilterMenu(null);
    };

    const hasActiveFilters =
        filterSubject !== 'All Subjects' ||
        filterNature !== 'All' ||
        filterPriority !== 'All Priorities' ||
        filterDate !== 'all_dates';

    const handleQuickCreateUniTask = (e) => {
        e.preventDefault();
        if (!quickTitle.trim()) return;

        const newTask = {
            id: Date.now(),
            subject: quickSubject,
            title: quickTitle.trim(),
            badge: quickBadge,
            priority: quickPriority || 'medium',
            date: quickDate || formatDisplayDate(new Date())
        };

        persistTasks([newTask, ...tasks]);
        setQuickTitle('');
        setHoveredQuickMenu(null);
    };

    const handleStartUniInlineEdit = (task) => {
        setOpenCardMenuId(null);
        setEditingUniTaskId(task.id);
        setOpenEditPicker(null);
        setEditUniDraft({
            title: task.title || '',
            subject: task.subject || uniSubjects[0] || 'General',
            badge: task.badge || uniNatures[0]?.value || 'assignment',
            priority: task.priority || uniPriorities[2]?.value || uniPriorities[0]?.value || 'medium',
            date: task.date || formatDisplayDate(new Date())
        });
    };

    const handleCancelUniInlineEdit = () => {
        setEditingUniTaskId(null);
        setOpenEditPicker(null);
        setEditUniDraft({ title: '', subject: '', badge: '', priority: 'medium', date: '' });
    };

    const handleSaveUniInlineEdit = (taskId) => {
        const trimmedTitle = editUniDraft.title.trim();
        if (!trimmedTitle) return;

        const updated = tasks.map(t =>
            t.id === taskId
                ? {
                    ...t,
                    title: trimmedTitle,
                    subject: editUniDraft.subject || t.subject,
                    badge: editUniDraft.badge || t.badge,
                    priority: editUniDraft.priority || t.priority || 'medium',
                    date: editUniDraft.date.trim() || t.date
                }
                : t
        );
        persistTasks(updated);
        setEditingUniTaskId(null);
        setOpenEditPicker(null);
        setEditUniDraft({ title: '', subject: '', badge: '', priority: 'medium', date: '' });
    };

    const handleDuplicateTask = (task) => {
        setOpenCardMenuId(null);
        const cloned = {
            ...task,
            id: Date.now(),
            title: `${task.title} (Copy)`,
            priority: task.priority || 'medium',
            date: task.date || formatDisplayDate(new Date())
        };
        persistTasks([cloned, ...tasks]);
    };

    const handleAddSubject = (e) => {
        e.preventDefault();
        const trimmed = newSubjectInput.trim();
        if (!trimmed || uniSubjects.includes(trimmed)) return;
        const updated = [...uniSubjects, trimmed];
        setUniSubjects(updated);
        setQuickSubject(trimmed);
        setNewSubjectInput('');
    };

    const handleRemoveSubject = (subToRemove) => {
        if (uniSubjects.length <= 1) return;
        setUniSubjects(uniSubjects.filter(s => s !== subToRemove));
    };

    const handleAddNature = (e) => {
        e.preventDefault();
        const trimmedLabel = newNatureLabel.trim();
        if (!trimmedLabel) return;
        const slug = trimmedLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (!slug || uniNatures.some(n => n.value === slug)) return;

        const newOption = {
            label: trimmedLabel,
            value: slug,
            iconName: 'custom'
        };
        const updated = [...uniNatures, newOption];
        setUniNatures(updated);
        setQuickBadge(slug);
        setNewNatureLabel('');
    };

    const handleRemoveNature = (valueToRemove) => {
        if (uniNatures.length <= 1) return;
        setUniNatures(uniNatures.filter(n => n.value !== valueToRemove));
    };

    const handleAddPriority = (e) => {
        e.preventDefault();
        const trimmedLabel = newPriorityLabel.trim();
        if (!trimmedLabel) return;
        const slug = trimmedLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (!slug || uniPriorities.some(p => p.value === slug)) return;

        const newOption = {
            label: trimmedLabel,
            value: slug
        };
        setUniPriorities([...uniPriorities, newOption]);
        setQuickPriority(slug);
        setNewPriorityLabel('');
    };

    const handleRemovePriority = (valueToRemove) => {
        if (uniPriorities.length <= 1) return;
        setUniPriorities(uniPriorities.filter(p => p.value !== valueToRemove));
    };

    const handleAddRoutineCategory = (e) => {
        e.preventDefault();
        const trimmed = newRoutineCatInput.trim();
        if (!trimmed || routineCategories.includes(trimmed)) return;
        setRoutineCategories([...routineCategories, trimmed]);
        setNewRoutineCatInput('');
    };

    const handleRemoveRoutineCategory = (catToRemove) => {
        if (routineCategories.length <= 1) return;
        setRoutineCategories(routineCategories.filter(c => c !== catToRemove));
    };

    const filteredTasks = tasks.filter(task => {
        const matchesNature = filterNature === 'All' || task.badge === filterNature;
        const matchesSubject = filterSubject === 'All Subjects' || task.subject === filterSubject;
        const taskPrio = (task.priority || 'medium').toLowerCase();
        const matchesPriority = filterPriority === 'All Priorities' || taskPrio === filterPriority;
        const matchesDate = matchesDateFilter(task.date, filterDate);
        return matchesNature && matchesSubject && matchesPriority && matchesDate;
    });

    const capitalize = value =>
        value ? value.charAt(0).toUpperCase() + value.slice(1) : '';

    const handleDeleteTask = (id) => {
        setOpenCardMenuId(null);
        const taskToDelete = tasks.find(task => task.id === id);
        const taskTitle = taskToDelete ? taskToDelete.title : 'this task';

        triggerDeleteConfirmation(
            'Delete University Task',
            `Are you sure you want to delete "${taskTitle}"? This action cannot be undone.`,
            () => {
                persistTasks(tasks.filter(task => task.id !== id));
            }
        );
    };

    const handleRemoveAllTasks = () => {
        if (tasks.length === 0) return;

        triggerDeleteConfirmation(
            'Remove All University Tasks',
            `Are you sure you want to remove all ${tasks.length} university ${tasks.length === 1 ? 'task' : 'tasks'} from the dashboard? This action cannot be undone.`,
            () => {
                persistTasks([]);
                setEditingUniTaskId(null);
                setOpenCardMenuId(null);
            }
        );
    };

    const getStoicAccentClass = (badge) => {
        switch (badge) {
            case 'exam': return 'stoic-accent-exam';
            case 'assignment': return 'stoic-accent-assignment';
            case 'quiz': return 'stoic-accent-quiz';
            case 'revise': return 'stoic-accent-revise';
            case 'presentation': return 'stoic-accent-presentation';
            case 'project': return 'stoic-accent-project';
            case 'lab': return 'stoic-accent-lab';
            case 'seminar': return 'stoic-accent-seminar';
            case 'workshop': return 'stoic-accent-workshop';
            case 'reading': return 'stoic-accent-reading';
            case 'research': return 'stoic-accent-research';
            case 'practical': return 'stoic-accent-practical';
            default: return 'stoic-accent-default';
        }
    };

    const shortSubjectLabel = (sub) => {
        if (sub === "App. of Info. & Comm. Tech.") return "ICT";
        if (sub === "Prog Fundamentals") return "Prog Fund.";
        return sub;
    };

    const activeNatureLabel =
        filterNature === 'All'
            ? 'All Natures'
            : (uniNatures.find(n => n.value === filterNature)?.label || capitalize(filterNature));

    const activePriorityFilterLabel =
        filterPriority === 'All Priorities'
            ? 'All Priorities'
            : (uniPriorities.find(p => p.value === filterPriority)?.label || capitalize(filterPriority));

    const activeDateFilterLabel =
        DATE_FILTER_OPTIONS.find(d => d.value === filterDate)?.label || 'All Dates';

    const activeQuickNatureLabel =
        uniNatures.find(n => n.value === quickBadge)?.label || capitalize(quickBadge);

    const activeQuickPriorityObj =
        uniPriorities.find(p => p.value === quickPriority) || {
            label: capitalize(quickPriority || 'medium'),
            value: quickPriority || 'medium'
        };

    const todayStr = formatDisplayDate(new Date());
    const tomorrowDate = new Date();
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    const tomorrowStr = formatDisplayDate(tomorrowDate);

    return (
        <div className="dashboard-container animate-fade">
            <div className="dashboard-split-30-right">
                {/* Left (~70%): University Tasks & Creation */}
                <section className="card tasks-overview-card">
                    <div className="card-header">
                        <h2 style={{ display: "flex", alignItems: "center" }}>
                            <GraduationCap size={16} style={{ marginRight: "6px" }} /> University Tasks &amp; Events
                        </h2>
                        <div className="card-header-right-group">
                            <span>
                                {filteredTasks.length} of {tasks.length} items shown
                            </span>
                            <button
                                type="button"
                                className={`taxonomy-tab-btn ${isTaxonomyDrawerOpen ? 'active' : ''}`}
                                onClick={() => setIsTaxonomyDrawerOpen(!isTaxonomyDrawerOpen)}
                                data-tooltip="Configure Subjects, Natures & Priorities"
                                data-tooltip-pos="bottom"
                            >
                                <SlidersHorizontal size={12} />
                                <span>Configure</span>
                            </button>
                            {tasks.length > 0 && (
                                <button
                                    type="button"
                                    className="stoic-action-btn delete-btn"
                                    onClick={handleRemoveAllTasks}
                                    data-tooltip="Remove All Uni. Tasks"
                                    data-tooltip-pos="bottom"
                                >
                                    <Trash2 size={12} />
                                    <span>Remove All</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Global Tabbed Drawer for Subjects, Natures & Priorities */}
                    {isTaxonomyDrawerOpen && (
                        <div className="taxonomy-manager-drawer">
                            <div className="taxonomy-drawer-top">
                                <div className="taxonomy-subtabs">
                                    <button
                                        type="button"
                                        className={`taxonomy-subtab ${taxonomyTab === 'university' ? 'active' : ''}`}
                                        onClick={() => setTaxonomyTab('university')}
                                    >
                                        University Subjects, Natures &amp; Priorities
                                    </button>
                                    <button
                                        type="button"
                                        className={`taxonomy-subtab ${taxonomyTab === 'routine' ? 'active' : ''}`}
                                        onClick={() => setTaxonomyTab('routine')}
                                    >
                                        Daily Routine Categories
                                    </button>
                                </div>
                                <button
                                    type="button"
                                    className="taxonomy-close-btn"
                                    onClick={() => setIsTaxonomyDrawerOpen(false)}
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
                                                placeholder="Add subject..."
                                                value={newSubjectInput}
                                                onChange={(e) => setNewSubjectInput(e.target.value)}
                                                className="taxonomy-input"
                                            />
                                            <button type="submit" className="taxonomy-add-btn">
                                                <Plus size={12} /> Add
                                            </button>
                                        </form>
                                        <div className="taxonomy-chip-list">
                                            {uniSubjects.map(sub => (
                                                <span key={sub} className="taxonomy-chip">
                                                    <span>{sub}</span>
                                                    {uniSubjects.length > 1 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveSubject(sub)}
                                                            className="taxonomy-chip-remove"
                                                        >
                                                            <X size={10} />
                                                        </button>
                                                    )}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="taxonomy-section">
                                        <div className="taxonomy-section-title">Task Natures</div>
                                        <form onSubmit={handleAddNature} className="taxonomy-add-form">
                                            <input
                                                type="text"
                                                placeholder="Add nature (e.g. Viva, Lab)..."
                                                value={newNatureLabel}
                                                onChange={(e) => setNewNatureLabel(e.target.value)}
                                                className="taxonomy-input"
                                            />
                                            <button type="submit" className="taxonomy-add-btn">
                                                <Plus size={12} /> Add
                                            </button>
                                        </form>
                                        <div className="taxonomy-chip-list">
                                            {uniNatures.map(nat => (
                                                <span key={nat.value} className="taxonomy-chip">
                                                    <span>{nat.label}</span>
                                                    {uniNatures.length > 1 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveNature(nat.value)}
                                                            className="taxonomy-chip-remove"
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
                                                placeholder="Add priority (e.g. Critical)..."
                                                value={newPriorityLabel}
                                                onChange={(e) => setNewPriorityLabel(e.target.value)}
                                                className="taxonomy-input"
                                            />
                                            <button type="submit" className="taxonomy-add-btn">
                                                <Plus size={12} /> Add
                                            </button>
                                        </form>
                                        <div className="taxonomy-chip-list">
                                            {uniPriorities.map(prio => (
                                                <span key={prio.value} className="taxonomy-chip">
                                                    <span>{prio.label}</span>
                                                    {uniPriorities.length > 1 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemovePriority(prio.value)}
                                                            className="taxonomy-chip-remove"
                                                            aria-label={`Remove ${prio.label} priority`}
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
                                    <div className="taxonomy-section-title">Daily Routine Categories</div>
                                    <form onSubmit={handleAddRoutineCategory} className="taxonomy-add-form">
                                        <input
                                            type="text"
                                            placeholder="Add routine category..."
                                            value={newRoutineCatInput}
                                            onChange={(e) => setNewRoutineCatInput(e.target.value)}
                                            className="taxonomy-input"
                                        />
                                        <button type="submit" className="taxonomy-add-btn">
                                            <Plus size={12} /> Add
                                        </button>
                                    </form>
                                    <div className="taxonomy-chip-list">
                                        {routineCategories.map(cat => (
                                            <span key={cat} className="taxonomy-chip">
                                                <span>{cat}</span>
                                                {routineCategories.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveRoutineCategory(cat)}
                                                        className="taxonomy-chip-remove"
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

                    {/* Hover-Dropdown Quick-Create Bar */}
                    <form onSubmit={handleQuickCreateUniTask} className="uni-quick-create-form">
                        <div className="uni-quick-input-shell">
                            {/* Hover Subject Dropdown */}
                            <div
                                className="uni-quick-chip-wrap hover-menu-anchor"
                                onMouseEnter={() => setHoveredQuickMenu('subject')}
                                onMouseLeave={() => setHoveredQuickMenu(null)}
                            >
                                <button
                                    type="button"
                                    className="uni-quick-chip subject-chip"
                                    data-tooltip="Choose Subject"
                                >
                                    <GraduationCap size={12} />
                                    <span>{shortSubjectLabel(quickSubject)}</span>
                                    <ChevronDown size={11} />
                                </button>

                                {hoveredQuickMenu === 'subject' && (
                                    <div className="uni-quick-popover hover-popover">
                                        <div className="uni-quick-popover-title">Subject</div>
                                        {uniSubjects.map(sub => (
                                            <button
                                                key={sub}
                                                type="button"
                                                className={`uni-quick-popover-item ${quickSubject === sub ? 'active' : ''}`}
                                                onClick={() => {
                                                    setQuickSubject(sub);
                                                    setHoveredQuickMenu(null);
                                                    quickInputRef.current?.focus();
                                                }}
                                            >
                                                {sub}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Main Title Input */}
                            <input
                                ref={quickInputRef}
                                type="text"
                                className="uni-quick-input"
                                placeholder="Quick add university task & press Enter..."
                                value={quickTitle}
                                onChange={(e) => setQuickTitle(e.target.value)}
                            />

                            {/* Hover Date Dropdown */}
                            <div
                                className="uni-quick-chip-wrap hover-menu-anchor"
                                onMouseEnter={() => setHoveredQuickMenu('date')}
                                onMouseLeave={() => setHoveredQuickMenu(null)}
                            >
                                <button
                                    type="button"
                                    className="uni-quick-chip date-chip"
                                    data-tooltip="Choose Created Date"
                                >
                                    <Calendar size={11} />
                                    <span>{quickDate}</span>
                                    <ChevronDown size={11} />
                                </button>

                                {hoveredQuickMenu === 'date' && (
                                    <div className="uni-quick-popover right-aligned hover-popover">
                                        <div className="uni-quick-popover-title">Created Date</div>
                                        <button
                                            type="button"
                                            className={`uni-quick-popover-item ${normalizeDateStr(quickDate) === normalizeDateStr(todayStr) ? 'active' : ''}`}
                                            onClick={() => {
                                                setQuickDate(todayStr);
                                                setHoveredQuickMenu(null);
                                            }}
                                        >
                                            Today ({todayStr})
                                        </button>
                                        <button
                                            type="button"
                                            className={`uni-quick-popover-item ${normalizeDateStr(quickDate) === normalizeDateStr(tomorrowStr) ? 'active' : ''}`}
                                            onClick={() => {
                                                setQuickDate(tomorrowStr);
                                                setHoveredQuickMenu(null);
                                            }}
                                        >
                                            Tomorrow ({tomorrowStr})
                                        </button>
                                        <input
                                            type="text"
                                            value={quickDate}
                                            onChange={(e) => setQuickDate(e.target.value)}
                                            placeholder="Dec 8, 2026"
                                            className="uni-quick-date-custom"
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Hover Priority Tag Dropdown (No Icons) */}
                            <div
                                className="uni-quick-chip-wrap hover-menu-anchor"
                                onMouseEnter={() => setHoveredQuickMenu('priority')}
                                onMouseLeave={() => setHoveredQuickMenu(null)}
                            >
                                <button
                                    type="button"
                                    className={`uni-quick-chip priority-tag ${getPriorityTagClass(activeQuickPriorityObj.value)} ${hoveredQuickMenu === 'priority' ? 'active' : ''}`}
                                    data-tooltip="Choose Priority"
                                >
                                    <span>{activeQuickPriorityObj.label}</span>
                                    <ChevronDown size={11} />
                                </button>
                                {hoveredQuickMenu === 'priority' && (
                                    <div className="uni-quick-popover right-aligned hover-popover">
                                        <div className="uni-quick-popover-title">Priority</div>
                                        {uniPriorities.map(opt => (
                                            <button
                                                key={opt.value}
                                                type="button"
                                                className={`uni-quick-popover-item ${quickPriority === opt.value ? 'active' : ''}`}
                                                onClick={() => {
                                                    setQuickPriority(opt.value);
                                                    setHoveredQuickMenu(null);
                                                    quickInputRef.current?.focus();
                                                }}
                                            >
                                                <span>{opt.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Hover Nature Badge Dropdown */}
                            <div
                                className="uni-quick-chip-wrap hover-menu-anchor"
                                onMouseEnter={() => setHoveredQuickMenu('nature')}
                                onMouseLeave={() => setHoveredQuickMenu(null)}
                            >
                                <button
                                    type="button"
                                    className={`uni-quick-chip badge-pill badge-${quickBadge}`}
                                    data-tooltip="Choose Nature"
                                >
                                    <Tag size={11} />
                                    <span>{activeQuickNatureLabel}</span>
                                    <ChevronDown size={11} />
                                </button>

                                {hoveredQuickMenu === 'nature' && (
                                    <div className="uni-quick-popover right-aligned hover-popover">
                                        <div className="uni-quick-popover-title">Task Nature</div>
                                        {uniNatures.map(opt => {
                                            const IconComp = getNatureIcon(opt.iconName);
                                            return (
                                                <button
                                                    key={opt.value}
                                                    type="button"
                                                    className={`uni-quick-popover-item ${quickBadge === opt.value ? 'active' : ''}`}
                                                    onClick={() => {
                                                        setQuickBadge(opt.value);
                                                        setHoveredQuickMenu(null);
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
                                <button type="submit" className="uni-quick-submit-btn" data-tooltip="Add Task">
                                    <Plus size={14} />
                                    <span>Add</span>
                                </button>
                            )}
                        </div>
                    </form>

                    {/* Hover Filter Toolbar (Subject, Nature, Priority, Date & Reset) */}
                    <div className="uni-filter-row">
                        <div
                            className="collapsible-filter-wrapper hover-menu-anchor"
                            onMouseEnter={() => setHoveredFilterMenu('subject')}
                            onMouseLeave={() => setHoveredFilterMenu(null)}
                        >
                            <button type="button" data-tooltip="Filter Subjects" className="collapsible-filter-trigger">
                                <Filter size={13} />
                                <span>{filterSubject}</span>
                                <ChevronDown size={13} />
                            </button>

                            {hoveredFilterMenu === 'subject' && (
                                <div className="collapsible-filter-dropdown hover-popover">
                                    {["All Subjects", ...uniSubjects].map(sub => (
                                        <button
                                            key={sub}
                                            type="button"
                                            className={`filter-dropdown-pill ${filterSubject === sub ? 'active' : ''}`}
                                            onClick={() => {
                                                setFilterSubject(sub);
                                                setHoveredFilterMenu(null);
                                            }}
                                        >
                                            {sub}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div
                            className="collapsible-filter-wrapper hover-menu-anchor"
                            onMouseEnter={() => setHoveredFilterMenu('nature')}
                            onMouseLeave={() => setHoveredFilterMenu(null)}
                        >
                            <button type="button" data-tooltip="Filter Natures" className="collapsible-filter-trigger">
                                <Filter size={13} />
                                <span>{activeNatureLabel}</span>
                                <ChevronDown size={13} />
                            </button>

                            {hoveredFilterMenu === 'nature' && (
                                <div className="collapsible-filter-dropdown hover-popover">
                                    <button
                                        type="button"
                                        className={`filter-dropdown-pill ${filterNature === 'All' ? 'active' : ''}`}
                                        onClick={() => {
                                            setFilterNature('All');
                                            setHoveredFilterMenu(null);
                                        }}
                                    >
                                        <ListTodo size={13} />
                                        <span>All Tasks</span>
                                    </button>
                                    {uniNatures.map(option => {
                                        const IconComp = getNatureIcon(option.iconName);
                                        return (
                                            <button
                                                key={option.value}
                                                type="button"
                                                className={`filter-dropdown-pill ${filterNature === option.value ? 'active' : ''}`}
                                                onClick={() => {
                                                    setFilterNature(option.value);
                                                    setHoveredFilterMenu(null);
                                                }}
                                            >
                                                <IconComp size={13} />
                                                <span>{option.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        <div
                            className="collapsible-filter-wrapper hover-menu-anchor"
                            onMouseEnter={() => setHoveredFilterMenu('priority')}
                            onMouseLeave={() => setHoveredFilterMenu(null)}
                        >
                            <button type="button" data-tooltip="Filter Priorities" className="collapsible-filter-trigger">
                                <Filter size={13} />
                                <span>{activePriorityFilterLabel}</span>
                                <ChevronDown size={13} />
                            </button>

                            {hoveredFilterMenu === 'priority' && (
                                <div className="collapsible-filter-dropdown hover-popover">
                                    <button
                                        type="button"
                                        className={`filter-dropdown-pill ${filterPriority === 'All Priorities' ? 'active' : ''}`}
                                        onClick={() => {
                                            setFilterPriority('All Priorities');
                                            setHoveredFilterMenu(null);
                                        }}
                                    >
                                        <span>All Priorities</span>
                                    </button>
                                    {uniPriorities.map(prio => (
                                        <button
                                            key={prio.value}
                                            type="button"
                                            className={`filter-dropdown-pill ${filterPriority === prio.value ? 'active' : ''}`}
                                            onClick={() => {
                                                setFilterPriority(prio.value);
                                                setHoveredFilterMenu(null);
                                            }}
                                        >
                                            <span className={`priority-tag ${getPriorityTagClass(prio.value)}`}>
                                                {prio.label}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div
                            className="collapsible-filter-wrapper hover-menu-anchor"
                            onMouseEnter={() => setHoveredFilterMenu('date')}
                            onMouseLeave={() => setHoveredFilterMenu(null)}
                        >
                            <button type="button" data-tooltip="Filter Dates" className="collapsible-filter-trigger">
                                <Calendar size={13} />
                                <span>{activeDateFilterLabel}</span>
                                <ChevronDown size={13} />
                            </button>

                            {hoveredFilterMenu === 'date' && (
                                <div className="collapsible-filter-dropdown hover-popover">
                                    {DATE_FILTER_OPTIONS.map(opt => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            className={`filter-dropdown-pill ${filterDate === opt.value ? 'active' : ''}`}
                                            onClick={() => {
                                                setFilterDate(opt.value);
                                                setHoveredFilterMenu(null);
                                            }}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                className="collapsible-filter-trigger"
                                onClick={handleResetAllFilters}
                                data-tooltip="Reset All Filters"
                            >
                                <RotateCcw size={12} />
                                <span>Reset Filters</span>
                            </button>
                        )}
                    </div>

                    <div className="tasks-scroll-container">
                        {filteredTasks.length === 0 ? (
                            <div className="empty-tasks-container">
                                <p className="empty-tasks-text">
                                    {tasks.length === 0
                                        ? 'Type above to add your first academic task in one step.'
                                        : 'No tasks match your selected filters.'}
                                </p>

                                {tasks.length === 0 ? (
                                    <button
                                        type="button"
                                        className="empty-add-task-btn"
                                        onClick={() => quickInputRef.current?.focus()}
                                    >
                                        <Plus size={16} />
                                        <span>Add University Task</span>
                                    </button>
                                ) : (
                                    hasActiveFilters && (
                                        <button
                                            type="button"
                                            className="empty-add-task-btn"
                                            onClick={handleResetAllFilters}
                                        >
                                            <RotateCcw size={14} />
                                            <span>Reset All Filters</span>
                                        </button>
                                    )
                                )}
                            </div>
                        ) : (
                            <div className="tasks-grid-wrapped">
                                {filteredTasks.map(task => {
                                    const matchedNature = uniNatures.find(n => n.value === task.badge);
                                    const displayBadgeLabel = matchedNature ? matchedNature.label : capitalize(task.badge);

                                    const taskPriorityVal = (task.priority || 'medium').toLowerCase();
                                    const matchedPriority = uniPriorities.find(p => p.value === taskPriorityVal);
                                    const displayPriorityLabel = matchedPriority ? matchedPriority.label : capitalize(taskPriorityVal);

                                    const isEditingThis = editingUniTaskId === task.id;
                                    const isMenuOpen = openCardMenuId === task.id;
                                    const subjectChoices = uniSubjects.includes(task.subject)
                                        ? uniSubjects
                                        : (task.subject ? [task.subject, ...uniSubjects] : uniSubjects);
                                    const editNatureLabel =
                                        uniNatures.find(n => n.value === editUniDraft.badge)?.label ||
                                        capitalize(editUniDraft.badge);

                                    const editPriorityObj =
                                        uniPriorities.find(p => p.value === editUniDraft.priority) || {
                                            label: capitalize(editUniDraft.priority || 'medium'),
                                            value: editUniDraft.priority || 'medium'
                                        };

                                    return (
                                        <div
                                            key={task.id}
                                            className={`task-item-card stoic-focus-card ${getStoicAccentClass(isEditingThis ? editUniDraft.badge : task.badge)} ${isEditingThis ? 'is-inline-editing' : ''} ${isMenuOpen ? 'is-menu-open' : ''}`}
                                            draggable={!isEditingThis}
                                            onDragStart={event => {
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
                                                                    setOpenEditPicker(prev => (prev === 'subject' ? null : 'subject'))
                                                                }
                                                            >
                                                                <span>{editUniDraft.subject}</span>
                                                                <ChevronDown size={11} style={{ marginLeft: '4px', verticalAlign: '-1px' }} />
                                                            </button>

                                                            {openEditPicker === 'subject' && (
                                                                <div className="uni-quick-popover">
                                                                    <div className="uni-quick-popover-title">Choose Subject</div>
                                                                    {subjectChoices.map(sub => (
                                                                        <button
                                                                            key={sub}
                                                                            type="button"
                                                                            className={`uni-quick-popover-item ${editUniDraft.subject === sub ? 'active' : ''}`}
                                                                            onClick={() => {
                                                                                setEditUniDraft(prev => ({ ...prev, subject: sub }));
                                                                                setOpenEditPicker(null);
                                                                            }}
                                                                        >
                                                                            {sub}
                                                                        </button>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="task-top-meta">
                                                            <div className="uni-quick-chip-wrap">
                                                                <button
                                                                    type="button"
                                                                    className={`badge-pill badge-${editUniDraft.badge}`}
                                                                    onClick={() =>
                                                                        setOpenEditPicker(prev => (prev === 'nature' ? null : 'nature'))
                                                                    }
                                                                >
                                                                    <span>{editNatureLabel}</span>
                                                                    <ChevronDown size={10} style={{ marginLeft: '3px', verticalAlign: '-1px' }} />
                                                                </button>

                                                                {openEditPicker === 'nature' && (
                                                                    <div className="uni-quick-popover right-aligned">
                                                                        <div className="uni-quick-popover-title">Choose Nature</div>
                                                                        {uniNatures.map(opt => {
                                                                            const IconComp = getNatureIcon(opt.iconName);
                                                                            return (
                                                                                <button
                                                                                    key={opt.value}
                                                                                    type="button"
                                                                                    className={`uni-quick-popover-item ${editUniDraft.badge === opt.value ? 'active' : ''}`}
                                                                                    onClick={() => {
                                                                                        setEditUniDraft(prev => ({ ...prev, badge: opt.value }));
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
                                                                setEditUniDraft(prev => ({ ...prev, title: e.target.value }));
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
                                                            className="task-title"
                                                            placeholder="Task title..."
                                                            style={{
                                                                width: '100%',
                                                                background: 'transparent',
                                                                border: 'none',
                                                                outline: 'none',
                                                                resize: 'none',
                                                                padding: 0
                                                            }}
                                                        />

                                                        <div className="task-meta-footer">
                                                            <input
                                                                type="text"
                                                                value={editUniDraft.date}
                                                                onChange={(e) => setEditUniDraft(prev => ({ ...prev, date: e.target.value }))}
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter') {
                                                                        e.preventDefault();
                                                                        handleSaveUniInlineEdit(task.id);
                                                                    } else if (e.key === 'Escape') {
                                                                        e.preventDefault();
                                                                        handleCancelUniInlineEdit();
                                                                    }
                                                                }}
                                                                className="task-date"
                                                                placeholder="Created Date: Dec 8, 2026"
                                                                aria-label="Created date"
                                                                style={{
                                                                    flex: 1,
                                                                    minWidth: 0,
                                                                    background: 'transparent',
                                                                    border: 'none',
                                                                    outline: 'none',
                                                                    padding: 0
                                                                }}
                                                            />

                                                            <div className="uni-quick-chip-wrap">
                                                                <button
                                                                    type="button"
                                                                    className={`priority-tag ${getPriorityTagClass(editPriorityObj.value)}`}
                                                                    onClick={() =>
                                                                        setOpenEditPicker(prev => (prev === 'priority' ? null : 'priority'))
                                                                    }
                                                                >
                                                                    <span>{editPriorityObj.label}</span>
                                                                    <ChevronDown size={10} style={{ marginLeft: '3px' }} />
                                                                </button>

                                                                {openEditPicker === 'priority' && (
                                                                    <div className="uni-quick-popover right-aligned">
                                                                        <div className="uni-quick-popover-title">Choose Priority</div>
                                                                        {uniPriorities.map(opt => (
                                                                            <button
                                                                                key={opt.value}
                                                                                type="button"
                                                                                className={`uni-quick-popover-item ${editUniDraft.priority === opt.value ? 'active' : ''}`}
                                                                                onClick={() => {
                                                                                    setEditUniDraft(prev => ({ ...prev, priority: opt.value }));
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

                                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px', marginTop: '4px' }}>
                                                            <button
                                                                type="button"
                                                                className="stoic-action-btn done-btn"
                                                                onClick={() => handleSaveUniInlineEdit(task.id)}
                                                            >
                                                                Save
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="stoic-action-btn delete-btn"
                                                                onClick={handleCancelUniInlineEdit}
                                                            >
                                                                Cancel
                                                            </button>
                                                        </div>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="task-item-top">
                                                        <span className="task-subject-badge">
                                                            {task.subject}
                                                        </span>
                                                        <div className="task-top-meta">
                                                            <span className={`badge-pill badge-${task.badge}`}>
                                                                {displayBadgeLabel}
                                                            </span>

                                                            <div className="task-card-menu-wrap">
                                                                <button
                                                                    type="button"
                                                                    className="task-card-menu-trigger"
                                                                    aria-label="Task actions"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setOpenCardMenuId(prev => (prev === task.id ? null : task.id));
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
                                                                            <span>Complete Task</span>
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
                                                        <div className="task-meta-footer">
                                                            <div className="task-date">
                                                                Created Date: {task.date || todayStr}
                                                            </div>
                                                            <span className={`priority-tag ${getPriorityTagClass(taskPriorityVal)}`}>
                                                                {displayPriorityLabel}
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

                {/* Right (~30%): Daily Routine Task Creation Center */}
                <aside className="daily-routine-right-30">
                    <GoogleTasksManager
                        ref={googleTasksRef}
                        routineTasks={routineTasks}
                        setRoutineTasks={setRoutineTasks}
                        triggerDeleteConfirmation={triggerDeleteConfirmation}
                    />
                </aside>
            </div>
        </div>
    );
}