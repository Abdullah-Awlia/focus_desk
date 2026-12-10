import React, { useState, useEffect, useCallback } from 'react';
import {
    X,
    Calendar as CalendarIcon,
    GraduationCap,
    Repeat,
    Plus,
    Check,
    Trash2
} from 'lucide-react';
import './UnifiedTaskModal.css';

const DEFAULT_SUBJECTS = [
    'App. of Info. & Comm. Tech.',
    'Prog Fundamentals',
    'Applied Physics',
    'Functional English',
    'Pak Studies',
    'Islamic Studies',
    'Pre Math',
    'Think'
];

const DEFAULT_NATURES = [
    { label: 'Assignment', value: 'assignment' },
    { label: 'Quiz', value: 'quiz' },
    { label: 'Revise', value: 'revise' },
    { label: 'Exam', value: 'exam' },
    { label: 'Presentation', value: 'presentation' },
    { label: 'Project', value: 'project' },
    { label: 'Lab', value: 'lab' },
    { label: 'Seminar', value: 'seminar' },
    { label: 'Workshop', value: 'workshop' },
    { label: 'Reading', value: 'reading' },
    { label: 'Research', value: 'research' },
    { label: 'Practical', value: 'practical' }
];

const DEFAULT_PRIORITIES = [
    { label: 'Now', value: 'now' },
    { label: 'High', value: 'high' },
    { label: 'Medium', value: 'medium' },
    { label: 'Low', value: 'low' }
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

const formatStandardDate = (dateInput) => {
    if (!dateInput) {
        return new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }
    const parsed = dateInput instanceof Date ? dateInput : new Date(dateInput);
    if (!isNaN(parsed.getTime())) {
        return parsed.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }
    return String(dateInput).trim();
};

const normalizeDateKey = (str) =>
    String(str || '').toLowerCase().replace(/,/g, '').replace(/\s+/g, ' ').trim();

const readSubjectsFromStorage = () => {
    try {
        const raw = localStorage.getItem('focusdesk_uni_subjects');
        const parsed = raw ? JSON.parse(raw) : null;
        if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_SUBJECTS;
        const cleaned = parsed
            .map((item) => (typeof item === 'string' ? item.trim() : item?.label || item?.name || ''))
            .filter(Boolean);
        return cleaned.length > 0 ? cleaned : DEFAULT_SUBJECTS;
    } catch {
        return DEFAULT_SUBJECTS;
    }
};

const readNaturesFromStorage = () => {
    try {
        const raw = localStorage.getItem('focusdesk_uni_natures');
        const parsed = raw ? JSON.parse(raw) : null;
        if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_NATURES;

        const normalized = parsed
            .map((item) => {
                if (typeof item === 'string') {
                    const label = item.trim();
                    const value = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                    return label && value ? { label, value } : null;
                }
                if (item && (item.value || item.label)) {
                    const label = String(item.label || item.value).trim();
                    const value = String(item.value || label)
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/^-|-$/g, '');
                    return label && value ? { label, value } : null;
                }
                return null;
            })
            .filter(Boolean);

        return normalized.length > 0 ? normalized : DEFAULT_NATURES;
    } catch {
        return DEFAULT_NATURES;
    }
};

const readPrioritiesFromStorage = () => {
    try {
        const raw = localStorage.getItem('focusdesk_uni_priorities');
        const parsed = raw ? JSON.parse(raw) : null;
        if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_PRIORITIES;

        const normalized = parsed
            .map((item) => {
                if (typeof item === 'string') {
                    const label = item.trim();
                    const value = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                    return label && value ? { label, value } : null;
                }
                if (item && (item.value || item.label)) {
                    const label = String(item.label || item.value).trim();
                    const value = String(item.value || label)
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/^-|-$/g, '');
                    return label && value ? { label, value } : null;
                }
                return null;
            })
            .filter(Boolean);

        return normalized.length > 0 ? normalized : DEFAULT_PRIORITIES;
    } catch {
        return DEFAULT_PRIORITIES;
    }
};

const readRoutineCategoriesFromStorage = () => {
    try {
        const raw = localStorage.getItem('focusdesk_routine_categories');
        const parsed = raw ? JSON.parse(raw) : null;
        if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_ROUTINE_CATEGORIES;
        const cleaned = parsed
            .map((item) => (typeof item === 'string' ? item.trim() : item?.label || item?.name || ''))
            .filter(Boolean);
        return cleaned.length > 0 ? cleaned : DEFAULT_ROUTINE_CATEGORIES;
    } catch {
        return DEFAULT_ROUTINE_CATEGORIES;
    }
};

const getModalPriorityClass = (value) => {
    const clean = String(value || 'medium').toLowerCase();
    if (clean === 'now' || clean === 'high' || clean === 'medium' || clean === 'low') {
        return `priority-badge-${clean}`;
    }
    return 'priority-badge-custom';
};

export default function UnifiedTaskModal({
    isOpen,
    onClose,
    initialMode = 'university',
    initialDate = '',
    calendarDate = null,
    editingTask = null,
    tasks = [],
    onSaveUniversityTask,
    onSaveRoutineTask,
    onMarkDone,
    onDeleteTask
}) {
    const [subjects, setSubjects] = useState(readSubjectsFromStorage);
    const [natures, setNatures] = useState(readNaturesFromStorage);
    const [priorities, setPriorities] = useState(readPrioritiesFromStorage);
    const [routineCategories, setRoutineCategories] = useState(readRoutineCategoriesFromStorage);

    const [mode, setMode] = useState(initialMode);
    const [title, setTitle] = useState('');
    const [subject, setSubject] = useState(() => readSubjectsFromStorage()[0]);
    const [badge, setBadge] = useState(() => readNaturesFromStorage()[0]?.value || 'assignment');
    const [priority, setPriority] = useState(() => readPrioritiesFromStorage()[2]?.value || 'medium');
    const [routineCategory, setRoutineCategory] = useState(() => readRoutineCategoriesFromStorage()[0]);
    const [dateStr, setDateStr] = useState(() => formatStandardDate(calendarDate || initialDate));

    const refreshTaxonomyFromStorage = useCallback(() => {
        const nextSubjects = readSubjectsFromStorage();
        const nextNatures = readNaturesFromStorage();
        const nextPriorities = readPrioritiesFromStorage();
        const nextCategories = readRoutineCategoriesFromStorage();

        setSubjects(nextSubjects);
        setNatures(nextNatures);
        setPriorities(nextPriorities);
        setRoutineCategories(nextCategories);

        setSubject((prev) => (nextSubjects.includes(prev) ? prev : nextSubjects[0]));
        setBadge((prev) => (nextNatures.some((n) => n.value === prev) ? prev : nextNatures[0].value));
        setPriority((prev) => (nextPriorities.some((p) => p.value === prev) ? prev : (nextPriorities[2]?.value || nextPriorities[0].value)));
        setRoutineCategory((prev) => (nextCategories.includes(prev) ? prev : nextCategories[0]));
    }, []);

    useEffect(() => {
        if (!isOpen) return;

        refreshTaxonomyFromStorage();
        const nextSubjects = readSubjectsFromStorage();
        const nextNatures = readNaturesFromStorage();
        const nextPriorities = readPrioritiesFromStorage();
        const nextCategories = readRoutineCategoriesFromStorage();

        if (editingTask) {
            setMode('university');
            setTitle(editingTask.title || '');
            setSubject(nextSubjects.includes(editingTask.subject) ? editingTask.subject : nextSubjects[0]);
            setBadge(
                nextNatures.some((n) => n.value === editingTask.badge)
                    ? editingTask.badge
                    : nextNatures[0].value
            );
            setPriority(
                nextPriorities.some((p) => p.value === editingTask.priority)
                    ? editingTask.priority
                    : (nextPriorities[2]?.value || nextPriorities[0].value)
            );
            setDateStr(formatStandardDate(editingTask.date || calendarDate || initialDate));
        } else if (calendarDate) {
            setMode('university');
            setTitle('');
            setSubject(nextSubjects[0]);
            setBadge(nextNatures[0].value);
            setPriority(nextPriorities[2]?.value || nextPriorities[0].value);
            setRoutineCategory(nextCategories[0]);
            setDateStr(formatStandardDate(calendarDate));
        } else {
            setMode(initialMode || 'university');
            setTitle('');
            setSubject(nextSubjects[0]);
            setBadge(nextNatures[0].value);
            setPriority(nextPriorities[2]?.value || nextPriorities[0].value);
            setRoutineCategory(nextCategories[0]);
            setDateStr(formatStandardDate(initialDate));
        }
    }, [isOpen, initialMode, initialDate, calendarDate, editingTask, refreshTaxonomyFromStorage]);

    useEffect(() => {
        const handleStorage = (e) => {
            if (
                !e.key ||
                e.key === 'focusdesk_uni_subjects' ||
                e.key === 'focusdesk_uni_natures' ||
                e.key === 'focusdesk_uni_priorities' ||
                e.key === 'focusdesk_routine_categories'
            ) {
                refreshTaxonomyFromStorage();
            }
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, [refreshTaxonomyFromStorage]);

    useEffect(() => {
        if (!isOpen) return;
        const handleEsc = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const activeDateContext = calendarDate || dateStr;
    const normalizedContextDate = normalizeDateKey(activeDateContext);

    const scheduledTasksForDate = activeDateContext
        ? tasks.filter((t) => {
            if (!t.date) return false;
            const current = normalizeDateKey(t.date);
            return current === normalizedContextDate || current.startsWith(normalizedContextDate);
        })
        : [];

    const effectiveMode = calendarDate ? 'university' : mode;

    const handleSetToday = () => {
        setDateStr(formatStandardDate(new Date()));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const trimmedTitle = title.trim();
        if (!trimmedTitle) return;

        const formattedDate = formatStandardDate(dateStr);

        if (effectiveMode === 'routine') {
            if (onSaveRoutineTask) {
                onSaveRoutineTask({
                    id: Date.now(),
                    text: trimmedTitle,
                    category: routineCategory,
                    done: false,
                    date: formattedDate,
                    subtasks: []
                });
            }
            setTitle('');
            onClose();
            return;
        }

        if (onSaveUniversityTask) {
            const payload = editingTask
                ? {
                    ...editingTask,
                    subject,
                    title: trimmedTitle,
                    badge,
                    priority,
                    date: formattedDate
                }
                : {
                    id: Date.now(),
                    subject,
                    title: trimmedTitle,
                    badge,
                    priority,
                    date: formattedDate,
                    subtasks: []
                };
            onSaveUniversityTask(payload, Boolean(editingTask));
        }

        setTitle('');
        if (!calendarDate || editingTask) onClose();
    };

    const getNatureLabel = (value) => {
        const found = natures.find((n) => n.value === value);
        if (found) return found.label;
        return value ? value.charAt(0).toUpperCase() + value.slice(1) : 'Task';
    };

    const getPriorityLabel = (value) => {
        const found = priorities.find((p) => p.value === value);
        if (found) return found.label;
        return value ? value.charAt(0).toUpperCase() + value.slice(1) : 'Medium';
    };

    const getPriorityTagClass = (value) => {
        const clean = String(value || 'medium').toLowerCase();
        if (clean === 'now' || clean === 'high' || clean === 'medium' || clean === 'low') {
            return `priority-tag-${clean}`;
        }
        return 'priority-tag-custom';
    };

    return (
        <div className="fullscreen-blur-overlay" onClick={onClose}>
            <div
                className={`unified-modal-card ${calendarDate ? 'with-calendar-split' : ''}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="unified-modal-header">
                    <div>
                        <h3>
                            {editingTask
                                ? 'Edit University Task'
                                : calendarDate
                                    ? `Tasks & Schedule — ${formatStandardDate(calendarDate)}`
                                    : 'Create New Item'}
                        </h3>
                        {calendarDate && (
                            <span className="unified-modal-subtitle">
                                {scheduledTasksForDate.length}{' '}
                                {scheduledTasksForDate.length === 1 ? 'task' : 'tasks'} scheduled on this date
                            </span>
                        )}
                    </div>

                    <button
                        type="button"
                        className="unified-modal-close"
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        <X size={16} />
                    </button>
                </div>

                <div className={calendarDate ? 'unified-modal-split-body' : 'unified-modal-single-body'}>
                    {calendarDate && (
                        <div className="unified-scheduled-column">
                            <div className="unified-field-label">
                                Scheduled on {formatStandardDate(calendarDate)}
                            </div>

                            {scheduledTasksForDate.length === 0 ? (
                                <div className="unified-empty-list">
                                    <p>No tasks scheduled for this date.</p>
                                </div>
                            ) : (
                                <div className="unified-scheduled-list">
                                    {scheduledTasksForDate.map((task) => {
                                        const taskPrio = (task.priority || 'medium').toLowerCase();
                                        return (
                                            <div key={task.id} className="unified-scheduled-item">
                                                <div className="unified-scheduled-info">
                                                    <div className="unified-scheduled-meta">
                                                        <span className={`badge-pill badge-${task.badge}`}>
                                                            {getNatureLabel(task.badge)}
                                                        </span>
                                                        <span className="unified-scheduled-subject">
                                                            {task.subject}
                                                        </span>
                                                        <span className={`priority-tag ${getPriorityTagClass(taskPrio)}`}>
                                                            {getPriorityLabel(taskPrio)}
                                                        </span>
                                                    </div>
                                                    <div className="unified-scheduled-title">{task.title}</div>
                                                </div>

                                                <div className="unified-scheduled-actions">
                                                    {onMarkDone && (
                                                        <button
                                                            type="button"
                                                            className="unified-icon-btn complete"
                                                            onClick={(e) => onMarkDone(task, e)}
                                                            title="Mark Done"
                                                        >
                                                            <Check size={14} />
                                                        </button>
                                                    )}
                                                    {onDeleteTask && (
                                                        <button
                                                            type="button"
                                                            className="unified-icon-btn delete"
                                                            onClick={() => onDeleteTask(task.id)}
                                                            title="Delete Task"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="unified-modal-form">
                        {!editingTask && !calendarDate && (
                            <div className="unified-mode-switch">
                                <button
                                    type="button"
                                    className={`unified-mode-btn ${mode === 'university' ? 'active' : ''}`}
                                    onClick={() => setMode('university')}
                                >
                                    <GraduationCap size={15} />
                                    <span>University Task</span>
                                </button>
                                <button
                                    type="button"
                                    className={`unified-mode-btn ${mode === 'routine' ? 'active' : ''}`}
                                    onClick={() => setMode('routine')}
                                >
                                    <Repeat size={15} />
                                    <span>Daily Routine Task</span>
                                </button>
                            </div>
                        )}

                        <div className="unified-field-group">
                            <label className="unified-field-label">Title</label>
                            <input
                                type="text"
                                className="unified-text-input"
                                placeholder={
                                    effectiveMode === 'routine'
                                        ? 'e.g., Revise calculus notes or Fajr & evening walk...'
                                        : 'e.g., Lab 4 report or Chapter 3 quiz...'
                                }
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                                autoFocus
                            />
                        </div>

                        <div className="unified-field-group">
                            <div className="unified-field-label-row">
                                <label className="unified-field-label">Created Date</label>
                                <button
                                    type="button"
                                    className="unified-today-btn"
                                    onClick={handleSetToday}
                                >
                                    Today
                                </button>
                            </div>
                            <div className="unified-date-input-wrap">
                                <CalendarIcon size={14} className="unified-date-icon" />
                                <input
                                    type="text"
                                    className="unified-date-input"
                                    value={dateStr}
                                    onChange={(e) => setDateStr(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {effectiveMode === 'university' ? (
                            <>
                                <div className="unified-field-group">
                                    <label className="unified-field-label">Subject</label>
                                    <div className="unified-pill-grid">
                                        {subjects.map((sub) => (
                                            <button
                                                key={sub}
                                                type="button"
                                                className={`unified-choice-pill ${subject === sub ? 'active' : ''}`}
                                                onClick={() => setSubject(sub)}
                                            >
                                                {sub}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="unified-field-group">
                                    <label className="unified-field-label">Nature of Task</label>
                                    <div className="unified-pill-grid">
                                        {natures.map((nat) => (
                                            <button
                                                key={nat.value}
                                                type="button"
                                                className={`unified-choice-pill nature-pill-${nat.value} ${badge === nat.value ? 'active' : ''}`}
                                                onClick={() => setBadge(nat.value)}
                                            >
                                                {nat.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="unified-field-group">
                                    <label className="unified-field-label">Priority</label>
                                    <div className="unified-pill-grid">
                                        {priorities.map((prio) => (
                                            <button
                                                key={prio.value}
                                                type="button"
                                                className={`unified-choice-pill priority-choice-pill priority-choice-${prio.value} ${priority === prio.value ? 'active' : ''}`}
                                                onClick={() => setPriority(prio.value)}
                                            >
                                                {prio.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="unified-field-group">
                                <label className="unified-field-label">Routine Category</label>
                                <div className="unified-pill-grid">
                                    {routineCategories.map((cat) => (
                                        <button
                                            key={cat}
                                            type="button"
                                            className={`unified-choice-pill ${routineCategory === cat ? 'active' : ''}`}
                                            onClick={() => setRoutineCategory(cat)}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="unified-modal-footer">
                            <button type="button" className="unified-cancel-btn" onClick={onClose}>
                                Cancel
                            </button>
                            <button type="submit" className="unified-submit-btn">
                                <Plus size={16} />
                                <span>
                                    {editingTask
                                        ? 'Save Changes'
                                        : effectiveMode === 'routine'
                                            ? 'Add Routine Task'
                                            : 'Save Task'}
                                </span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}