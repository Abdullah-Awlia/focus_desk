import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
    Calendar as CalendarIcon,
    ChevronLeft,
    ChevronRight,
    ChevronDown,
    GraduationCap,
    Tag,
    Plus,
    Check,
    Trash2,
    Lock,
    PanelRightClose,
    PanelRightOpen
} from 'lucide-react';
import './CalendarView.css';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DRAWER_COLLAPSED_KEY = 'focusdesk_cal_drawer_collapsed';

const FALLBACK_NATURES = [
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

const FALLBACK_SUBJECTS = [
    'App. of Info. & Comm. Tech.',
    'Prog Fundamentals',
    'Applied Physics',
    'Functional English',
    'Pak Studies',
    'Islamic Studies'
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

const getSubjectColor = (subject, subjectsList = FALLBACK_SUBJECTS) => {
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

const formatDateString = (dateObj) =>
    dateObj.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });

const readDrawerCollapsed = () => {
    try {
        return localStorage.getItem(DRAWER_COLLAPSED_KEY) === 'true';
    } catch {
        return false;
    }
};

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

const getDaysLeftText = (deadlineStr, todayDay = toStartOfDay(new Date())) => {
    const due = toStartOfDay(deadlineStr);
    if (!due || !todayDay) return '';
    const diff = Math.round((due.getTime() - todayDay.getTime()) / 86400000);
    if (diff < 0) return `${Math.abs(diff)}d overdue`;
    if (diff === 0) return 'due today';
    if (diff === 1) return '1d left';
    return `${diff}d left`;
};

const getDynamicPriorityFromDate = (dateStr, todayDay = toStartOfDay(new Date())) => {
    const due = toStartOfDay(dateStr);
    if (!due || !todayDay) return 'medium';
    const diff = Math.round((due.getTime() - todayDay.getTime()) / 86400000);
    if (diff <= 0) return 'now';
    if (diff <= 2) return 'high';
    if (diff <= 7) return 'medium';
    return 'low';
};

const readNaturesFromStorage = () => {
    try {
        const raw = localStorage.getItem('focusdesk_uni_natures');
        const parsed = raw ? JSON.parse(raw) : null;
        if (!Array.isArray(parsed) || parsed.length === 0) return FALLBACK_NATURES;

        const normalized = parsed
            .map((item) => {
                if (typeof item === 'string') {
                    const slug = item.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                    return slug ? { label: item, value: slug } : null;
                }
                if (item && item.value) {
                    return {
                        label: item.label || item.value,
                        value: item.value
                    };
                }
                return null;
            })
            .filter(Boolean);

        return normalized.length > 0 ? normalized : FALLBACK_NATURES;
    } catch {
        return FALLBACK_NATURES;
    }
};

const readSubjectsFromStorage = () => {
    try {
        const raw = localStorage.getItem('focusdesk_uni_subjects');
        const parsed = raw ? JSON.parse(raw) : null;
        if (!Array.isArray(parsed) || parsed.length === 0) return FALLBACK_SUBJECTS;
        const cleaned = parsed
            .map((item) => (typeof item === 'string' ? item.trim() : item?.label || item?.name || ''))
            .filter(Boolean);
        return cleaned.length > 0 ? cleaned : FALLBACK_SUBJECTS;
    } catch {
        return FALLBACK_SUBJECTS;
    }
};

const shortSubjectLabel = (sub) => {
    if (sub === 'App. of Info. & Comm. Tech.') return 'ICT';
    if (sub === 'Prog Fundamentals') return 'Prog Fund.';
    return sub;
};

const capitalize = (str) => (str ? str.charAt(0).toUpperCase() + str.slice(1) : '');

const getQuietPriorityTone = (value) => {
    const clean = String(value || 'medium').toLowerCase();
    if (clean === 'now' || clean === 'high' || clean === 'medium' || clean === 'low') {
        return `quiet-prio-${clean}`;
    }
    return 'quiet-prio-custom';
};

const normalizeDate = (str) =>
    String(str || '').toLowerCase().replace(/,/g, '').replace(/\s+/g, ' ').trim();

export default function CalendarView({
    tasks = [],
    setTasks,
    onMarkDone,
    onDeleteTask
}) {
    const [currentDate, setCurrentDate] = useState(() => new Date());
    const [todayStamp, setTodayStamp] = useState(() => formatDateString(new Date()));
    const [slideDirection, setSlideDirection] = useState('next');
    const [monthKey, setMonthKey] = useState(0);
    const [natures, setNatures] = useState(readNaturesFromStorage);
    const [subjects, setSubjects] = useState(readSubjectsFromStorage);

    const [selectedDayStr, setSelectedDayStr] = useState(() => formatDateString(new Date()));
    const [isDrawerCollapsed, setIsDrawerCollapsed] = useState(readDrawerCollapsed);
    const [quickTitle, setQuickTitle] = useState('');
    const [quickSubject, setQuickSubject] = useState(() => readSubjectsFromStorage()[0]);
    const [quickNature, setQuickNature] = useState(() => readNaturesFromStorage()[0]?.value || 'assignment');
    const [openDrawerMenu, setOpenDrawerMenu] = useState(null);

    const drawerInputRef = useRef(null);

    useEffect(() => {
        const updateToday = () => {
            const next = formatDateString(new Date());
            setTodayStamp((prev) => (prev === next ? prev : next));
        };
        const interval = setInterval(updateToday, 60000);
        window.addEventListener('focus', updateToday);
        return () => {
            clearInterval(interval);
            window.removeEventListener('focus', updateToday);
        };
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem(DRAWER_COLLAPSED_KEY, String(isDrawerCollapsed));
        } catch {
            // ignore storage errors
        }
    }, [isDrawerCollapsed]);

    useEffect(() => {
        const handleOutsideOrEscape = (e) => {
            if (e.type === 'keydown' && e.key === 'Escape') {
                setOpenDrawerMenu(null);
                return;
            }
            if (e.type === 'mousedown' && !e.target.closest('.cal-drawer-menu-anchor')) {
                setOpenDrawerMenu(null);
            }
        };

        document.addEventListener('mousedown', handleOutsideOrEscape);
        document.addEventListener('keydown', handleOutsideOrEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutsideOrEscape);
            document.removeEventListener('keydown', handleOutsideOrEscape);
        };
    }, []);

    const syncTaxonomy = useCallback(() => {
        const nextNatures = readNaturesFromStorage();
        const nextSubjects = readSubjectsFromStorage();
        setNatures(nextNatures);
        setSubjects(nextSubjects);
        setQuickSubject((prev) => (nextSubjects.includes(prev) ? prev : nextSubjects[0]));
        setQuickNature((prev) => (nextNatures.some((n) => n.value === prev) ? prev : nextNatures[0].value));
    }, []);

    useEffect(() => {
        syncTaxonomy();
        const handleStorage = (e) => {
            if (!e.key || e.key === 'focusdesk_uni_natures' || e.key === 'focusdesk_uni_subjects') {
                syncTaxonomy();
            }
            if (!e.key || e.key === DRAWER_COLLAPSED_KEY) {
                setIsDrawerCollapsed(readDrawerCollapsed());
            }
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, [syncTaxonomy]);

    useEffect(() => {
        if (!isDrawerCollapsed && selectedDayStr) {
            const timer = setTimeout(() => {
                drawerInputRef.current?.focus();
            }, 60);
            return () => clearTimeout(timer);
        }
    }, [isDrawerCollapsed, selectedDayStr]);
    useEffect(() => {
        const handleTypeToCreateTask = (e) => {
            const activeTag = document.activeElement?.tagName;
            const isTypingField =
                activeTag === 'INPUT' ||
                activeTag === 'TEXTAREA' ||
                activeTag === 'SELECT' ||
                document.activeElement?.isContentEditable;
            const overlayOpen = Boolean(
                document.querySelector('.cli-overlay-backdrop') ||
                document.querySelector('.delete-modal-backdrop') ||
                document.querySelector('.done-basket-drawer.is-open') ||
                document.querySelector('.alerts-namaz-panel')
            );

            if (!isTypingField && !overlayOpen && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
                if (isDrawerCollapsed) {
                    setIsDrawerCollapsed(false);
                }
                if (!selectedDayStr) {
                    const now = new Date();
                    setCurrentDate(new Date(now.getFullYear(), now.getMonth(), 1));
                    setSelectedDayStr(formatDateString(now));
                }
                requestAnimationFrame(() => {
                    drawerInputRef.current?.focus();
                });
            }
        };

        window.addEventListener('keydown', handleTypeToCreateTask);
        return () => window.removeEventListener('keydown', handleTypeToCreateTask);
    }, [isDrawerCollapsed, selectedDayStr]);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const todayDay = useMemo(() => toStartOfDay(todayStamp) || toStartOfDay(new Date()), [todayStamp]);

    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const prevMonth = () => {
        setSlideDirection('prev');
        setMonthKey((k) => k + 1);
        setCurrentDate(new Date(year, month - 1, 1));
    };

    const nextMonth = () => {
        setSlideDirection('next');
        setMonthKey((k) => k + 1);
        setCurrentDate(new Date(year, month + 1, 1));
    };

    const goToday = () => {
        const now = new Date();
        setSlideDirection('next');
        setMonthKey((k) => k + 1);
        setCurrentDate(now);
        setSelectedDayStr(formatDateString(now));
    };

    const cells = useMemo(() => {
        const list = [];
        for (let i = firstDayOfMonth - 1; i >= 0; i--) {
            list.push({ day: daysInPrevMonth - i, currentMonth: false });
        }
        for (let d = 1; d <= daysInMonth; d++) {
            list.push({ day: d, currentMonth: true });
        }
        const remaining = (7 - (list.length % 7)) % 7;
        for (let i = 1; i <= remaining; i++) {
            list.push({ day: i, currentMonth: false });
        }
        return list;
    }, [firstDayOfMonth, daysInMonth, daysInPrevMonth]);

    const monthTitle = currentDate.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric'
    });

    const getTasksForDate = useCallback(
        (dateObj) => {
            const target = normalizeDate(formatDateString(dateObj));
            return tasks.filter((t) => {
                if (!t.date) return false;
                const current = normalizeDate(t.date);
                return current === target || current.startsWith(target);
            });
        },
        [tasks]
    );

    const activeDayStr = selectedDayStr || todayStamp;

    const selectedDayTasks = useMemo(() => {
        const target = normalizeDate(activeDayStr);
        return tasks.filter((t) => {
            if (!t.date) return false;
            const current = normalizeDate(t.date);
            return current === target || current.startsWith(target);
        });
    }, [activeDayStr, tasks]);

    const monthDeadlineCount = useMemo(() => {
        return tasks.filter((t) => {
            const d = toStartOfDay(t.date);
            return d && d.getFullYear() === year && d.getMonth() === month;
        }).length;
    }, [tasks, year, month]);

    const legendSubjects = useMemo(() => {
        const set = new Set(subjects);
        tasks.forEach((t) => {
            if (t.subject) set.add(t.subject);
        });
        return Array.from(set);
    }, [subjects, tasks]);

    const handleCellClick = (cell) => {
        if (!cell.currentMonth) return;
        const clickedDate = new Date(year, month, cell.day);
        const formatted = formatDateString(clickedDate);
        setSelectedDayStr(formatted);
        if (isDrawerCollapsed) {
            setIsDrawerCollapsed(false);
        }
        setQuickTitle('');
        setOpenDrawerMenu(null);
    };

    const handleQuickAddForDay = (e) => {
        e.preventDefault();
        if (!activeDayStr || !quickTitle.trim() || !setTasks) return;

        const created = {
            id: Date.now(),
            subject: quickSubject,
            title: quickTitle.trim(),
            badge: quickNature,
            priority: getDynamicPriorityFromDate(activeDayStr, todayDay),
            priorityLocked: false,
            date: activeDayStr
        };

        setTasks((prev) => {
            const updated = [created, ...prev];
            try {
                localStorage.setItem('bs_cs_tasks', JSON.stringify(updated));
            } catch {
                // ignore
            }
            return updated;
        });
        setQuickTitle('');
        setOpenDrawerMenu(null);
    };

    const getNatureLabel = (value) => {
        const found = natures.find((n) => n.value === value);
        return found ? found.label : capitalize(value || 'Task');
    };

    const isDrawerOpen = !isDrawerCollapsed;

    return (
        <div className="calendar-page-container animate-fade">
            <div className={`cal-split-workspace ${isDrawerOpen ? 'has-right-drawer' : 'is-drawer-collapsed'}`}>
                <div className="card master-table-card cal-main-stage">
                    <div className="cal-top-bar">
                        <div className="cal-heading-group">
                            <CalendarIcon size={17} />
                            <h2>{monthTitle}</h2>
                            <span className="cal-month-summary">
                                {monthDeadlineCount} {monthDeadlineCount === 1 ? 'deadline' : 'deadlines'} this month
                            </span>
                        </div>

                        <div className="calendar-header-controls">
                            <button type="button" className="cal-nav-btn" onClick={goToday}>
                                Today
                            </button>
                            <button type="button" className="cal-nav-btn" onClick={prevMonth} aria-label="Previous Month">
                                <ChevronLeft size={14} />
                            </button>
                            <button type="button" className="cal-nav-btn" onClick={nextMonth} aria-label="Next Month">
                                <ChevronRight size={14} />
                            </button>
                            {isDrawerCollapsed && (
                                <button
                                    type="button"
                                    className="cal-nav-btn"
                                    onClick={() => setIsDrawerCollapsed(false)}
                                >
                                    <PanelRightOpen size={14} />
                                    <span>Scheduled Tasks</span>
                                </button>
                            )}
                        </div>
                    </div>

                    <div
                        key={monthKey}
                        className={`google-cal-grid ${slideDirection === 'next' ? 'cal-anim-next' : 'cal-anim-prev'}`}
                    >
                        {weekdays.map((day) => (
                            <div key={day} className="google-cal-weekday">{day}</div>
                        ))}

                        {cells.map((cell, idx) => {
                            const cellDate = cell.currentMonth ? new Date(year, month, cell.day) : null;
                            const cellFormatted = cellDate ? formatDateString(cellDate) : '';
                            const isToday =
                                Boolean(todayDay) &&
                                cell.currentMonth &&
                                cell.day === todayDay.getDate() &&
                                month === todayDay.getMonth() &&
                                year === todayDay.getFullYear();

                            const isSelected =
                                cell.currentMonth &&
                                activeDayStr &&
                                normalizeDate(cellFormatted) === normalizeDate(activeDayStr);

                            const dayTasks = cellDate ? getTasksForDate(cellDate) : [];

                            return (
                                <div
                                    key={idx}
                                    role={cell.currentMonth ? 'button' : undefined}
                                    tabIndex={cell.currentMonth ? 0 : -1}
                                    onClick={() => handleCellClick(cell)}
                                    onKeyDown={(e) => {
                                        if (cell.currentMonth && (e.key === 'Enter' || e.key === ' ')) {
                                            e.preventDefault();
                                            handleCellClick(cell);
                                        }
                                    }}
                                    className={`google-cal-cell ${!cell.currentMonth ? 'outside-month' : ''} ${isSelected ? 'is-selected' : ''}`}
                                >
                                    <span className={`google-cal-day-num ${isToday ? 'today' : ''}`}>
                                        {cell.day}
                                    </span>

                                    <div className="cal-dots-container">
                                        {dayTasks.map((task) => {
                                            const subColor = getSubjectColor(task.subject, legendSubjects);
                                            return (
                                                <span
                                                    key={task.id}
                                                    className="cal-task-dot"
                                                    style={{ backgroundColor: subColor }}
                                                    title={`${task.subject} · ${task.title} (${getNatureLabel(task.badge)})`}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="cal-legend-bar">
                        {legendSubjects.map((sub) => (
                            <span key={sub} className="cal-legend-item">
                                <span
                                    className="cal-task-dot"
                                    style={{ backgroundColor: getSubjectColor(sub, legendSubjects) }}
                                />
                                <span>{sub}</span>
                            </span>
                        ))}
                    </div>
                </div>

                <aside
                    className={`cal-right-drawer ${isDrawerOpen ? 'is-open' : 'is-collapsed'}`}
                    aria-hidden={!isDrawerOpen}
                >
                    <div className="card cal-right-drawer-card">
                        <div className="cal-drawer-header">
                            <div className="cal-drawer-title-col">
                                <span className="cal-drawer-eyebrow">Scheduled Tasks</span>
                                <div className="cal-drawer-date">{activeDayStr}</div>
                                <div className="cal-drawer-meta">
                                    {getDaysLeftText(activeDayStr, todayDay)}
                                    {getDaysLeftText(activeDayStr, todayDay) ? ' · ' : ''}
                                    {selectedDayTasks.length} {selectedDayTasks.length === 1 ? 'task' : 'tasks'}
                                </div>
                            </div>

                            <button
                                type="button"
                                className="cal-agenda-toggle-btn"
                                onClick={() => setIsDrawerCollapsed((prev) => !prev)}
                                aria-expanded={isDrawerOpen}
                                aria-label={isDrawerOpen ? 'Collapse scheduled tasks' : 'Expand scheduled tasks'}
                                title={isDrawerOpen ? 'Collapse panel' : 'Expand panel'}
                            >
                                {isDrawerOpen ? <PanelRightClose size={14} /> : <PanelRightOpen size={14} />}
                                <span>{isDrawerOpen ? 'Collapse' : 'Expand'}</span>
                            </button>
                        </div>

                        {setTasks && (
                            <form onSubmit={handleQuickAddForDay} className="cal-drawer-form">
                                <div className="cal-drawer-chips-row">
                                    <div className="uni-quick-chip-wrap cal-drawer-menu-anchor">
                                        <button
                                            type="button"
                                            className={`uni-quick-chip subject-chip ${openDrawerMenu === 'subject' ? 'is-open' : ''}`}
                                            aria-expanded={openDrawerMenu === 'subject'}
                                            onClick={() =>
                                                setOpenDrawerMenu((prev) => (prev === 'subject' ? null : 'subject'))
                                            }
                                        >
                                            <span
                                                className="cal-task-dot"
                                                style={{ backgroundColor: getSubjectColor(quickSubject, legendSubjects) }}
                                            />
                                            <GraduationCap size={12} />
                                            <span>{shortSubjectLabel(quickSubject)}</span>
                                            <ChevronDown size={11} />
                                        </button>

                                        {openDrawerMenu === 'subject' && (
                                            <div className="uni-quick-popover">
                                                <div className="uni-quick-popover-title">Subject</div>
                                                {subjects.map((sub) => (
                                                    <button
                                                        key={sub}
                                                        type="button"
                                                        className={`uni-quick-popover-item ${quickSubject === sub ? 'active' : ''}`}
                                                        onClick={() => {
                                                            setQuickSubject(sub);
                                                            setOpenDrawerMenu(null);
                                                            drawerInputRef.current?.focus();
                                                        }}
                                                    >
                                                        <span
                                                            className="cal-task-dot"
                                                            style={{ backgroundColor: getSubjectColor(sub, legendSubjects) }}
                                                        />
                                                        <span>{sub}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="uni-quick-chip-wrap cal-drawer-menu-anchor">
                                        <button
                                            type="button"
                                            className={`uni-quick-chip ${openDrawerMenu === 'nature' ? 'is-open' : ''}`}
                                            aria-expanded={openDrawerMenu === 'nature'}
                                            onClick={() =>
                                                setOpenDrawerMenu((prev) => (prev === 'nature' ? null : 'nature'))
                                            }
                                        >
                                            <Tag size={11} />
                                            <span>{getNatureLabel(quickNature)}</span>
                                            <ChevronDown size={11} />
                                        </button>

                                        {openDrawerMenu === 'nature' && (
                                            <div className="uni-quick-popover right-aligned">
                                                <div className="uni-quick-popover-title">Task Nature</div>
                                                {natures.map((nat) => (
                                                    <button
                                                        key={nat.value}
                                                        type="button"
                                                        className={`uni-quick-popover-item ${quickNature === nat.value ? 'active' : ''}`}
                                                        onClick={() => {
                                                            setQuickNature(nat.value);
                                                            setOpenDrawerMenu(null);
                                                            drawerInputRef.current?.focus();
                                                        }}
                                                    >
                                                        <span>{nat.label}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="cal-drawer-input-row">
                                    <input
                                        ref={drawerInputRef}
                                        type="text"
                                        value={quickTitle}
                                        onChange={(e) => setQuickTitle(e.target.value)}
                                        placeholder={`Schedule task for ${activeDayStr}...`}
                                        className="cal-quick-input"
                                    />
                                    {quickTitle.trim() && (
                                        <button type="submit" className="cal-quick-add-btn">
                                            <Plus size={14} />
                                            <span>Add</span>
                                        </button>
                                    )}
                                </div>
                            </form>
                        )}

                        <div className="cal-drawer-task-list">
                            {selectedDayTasks.length === 0 ? (
                                <div className="cal-day-agenda-empty">
                                    No tasks scheduled for {activeDayStr}.
                                </div>
                            ) : (
                                selectedDayTasks.map((task) => {
                                    const leftText = getDaysLeftText(task.date, todayDay);
                                    const isOverdue = leftText.endsWith('overdue');
                                    const reminderSuffix = leftText ? ` (${leftText})` : '';
                                    const prioSlug = String(task.priority || getDynamicPriorityFromDate(task.date, todayDay)).toLowerCase();
                                    const prioLabel = capitalize(prioSlug);
                                    const subjectColor = getSubjectColor(task.subject, legendSubjects);

                                    return (
                                        <div
                                            key={task.id}
                                            className="task-item-card stoic-focus-card cal-dashboard-matched-card"
                                            style={{
                                                borderLeftColor: subjectColor,
                                                '--subject-color': subjectColor
                                            }}
                                        >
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
                                                        {getNatureLabel(task.badge)}
                                                    </span>

                                                    <span className="cal-day-task-actions">
                                                        {onMarkDone && (
                                                            <button
                                                                type="button"
                                                                className="cal-mini-icon-btn complete"
                                                                onClick={(e) => onMarkDone(task, e)}
                                                                title="Mark completed"
                                                            >
                                                                <Check size={13} />
                                                            </button>
                                                        )}
                                                        {onDeleteTask && (
                                                            <button
                                                                type="button"
                                                                className="cal-mini-icon-btn delete"
                                                                onClick={() => onDeleteTask(task.id)}
                                                                title="Delete task"
                                                            >
                                                                <Trash2 size={13} />
                                                            </button>
                                                        )}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="task-details-box">
                                                <div className="task-title">
                                                    {task.title}
                                                </div>

                                                <div className="task-calm-meta-row">
                                                    <span className={`task-calm-deadline ${isOverdue ? 'is-overdue' : ''}`}>
                                                        Due {task.date || activeDayStr}{reminderSuffix}
                                                    </span>

                                                    <span
                                                        className={`quiet-priority-label ${getQuietPriorityTone(prioSlug)}`}
                                                        title={task.priorityLocked ? 'Locked priority' : 'Automatic priority from due date'}
                                                    >
                                                        {task.priorityLocked && <Lock size={10} />}
                                                        <span>{prioLabel}</span>
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}