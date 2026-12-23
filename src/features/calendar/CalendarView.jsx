import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
    Calendar as CalendarIcon,
    ChevronLeft,
    ChevronRight,
    Plus,
    Check,
    Edit3,
    Trash2,
    Lock,
    PanelRightClose,
    PanelRightOpen
} from 'lucide-react';
import {
    DEFAULT_PRIORITY_OPTIONS,
    getDaysLeftFromDeadline,
    formatDaysLeftReminder,
    computeDynamicPriority,
    applyUniversityTaskDraft
} from '../dashboard/taskModel';
import { formatDisplayDate as formatDateString, toIsoDayKey, toStartOfDay } from '../../utils/dates';
import { DEFAULT_SUBJECTS, getSubjectColor } from '../../utils/subjects';
import { readString, writeString } from '../../utils/focusStorage';
import { capitalize, getQuietPriorityTone } from '../../utils/text';
import useTaskTaxonomy from '../../hooks/useTaskTaxonomy';
import UniversityTaskEditor from '../dashboard/components/UniversityTaskEditor';
import MoreActionsMenu from '../../components/shared/MoreActionsMenu';
import PickerMenu from '../../components/shared/PickerMenu';
import './CalendarView.css';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DRAWER_COLLAPSED_KEY = 'focusdesk_cal_drawer_collapsed';

const readDrawerCollapsed = () => {
    return readString(DRAWER_COLLAPSED_KEY) === 'true';
};

const getDaysLeftText = (deadlineStr, todayDay = toStartOfDay(new Date())) => {
    return formatDaysLeftReminder(getDaysLeftFromDeadline(deadlineStr, todayDay));
};

const getDynamicPriorityFromDate = (
    dateStr,
    todayDay = toStartOfDay(new Date()),
    priorities = DEFAULT_PRIORITY_OPTIONS
) => computeDynamicPriority({ date: dateStr }, priorities, todayDay);

const normalizeDate = (str) =>
    String(str || '').toLowerCase().replace(/,/g, '').replace(/\s+/g, ' ').trim();

export default function CalendarView({
    tasks = [],
    setTasks,
    onMarkDone,
    onDeleteTask,
    onUpdateUniversityTask
}) {
    const [currentDate, setCurrentDate] = useState(() => new Date());
    const [todayStamp, setTodayStamp] = useState(() => formatDateString(new Date()));
    const [slideDirection, setSlideDirection] = useState('next');
    const [monthKey, setMonthKey] = useState(0);
    const { subjects, natures, priorities } = useTaskTaxonomy();

    const [selectedDayStr, setSelectedDayStr] = useState(() => formatDateString(new Date()));
    const [isDrawerCollapsed, setIsDrawerCollapsed] = useState(readDrawerCollapsed);
    const [quickTitle, setQuickTitle] = useState('');
    const [quickSubject, setQuickSubject] = useState(() => subjects[0]);
    const [quickNature, setQuickNature] = useState(() => natures[0]?.value || 'assignment');
    const [editingTaskId, setEditingTaskId] = useState(null);
    const [editDraft, setEditDraft] = useState({
        title: '',
        subject: '',
        badge: '',
        priority: 'medium',
        priorityLocked: false,
        date: ''
    });

    const drawerInputRef = useRef(null);
    const editTitleRef = useRef(null);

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
        writeString(DRAWER_COLLAPSED_KEY, String(isDrawerCollapsed));
    }, [isDrawerCollapsed]);

    useEffect(() => {
        const handleStorage = (e) => {
            if (!e.key || e.key === DRAWER_COLLAPSED_KEY) {
                setIsDrawerCollapsed(readDrawerCollapsed());
            }
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    useEffect(() => {
        setQuickSubject((previous) => subjects.includes(previous) ? previous : subjects[0]);
        setQuickNature((previous) =>
            natures.some((nature) => nature.value === previous) ? previous : natures[0]?.value
        );
    }, [subjects, natures]);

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

        setTasks((prev) => [created, ...prev]);
        setQuickTitle('');
        setOpenDrawerMenu(null);
    };

    const getNatureLabel = (value) => {
        const found = natures.find((n) => n.value === value);
        return found ? found.label : capitalize(value || 'Task');
    };

    const handleStartTaskEdit = (task) => {
        setEditingTaskId(task.id);
        setEditDraft({
            title: task.title || '',
            subject: task.subject || subjects[0] || 'General',
            badge: task.badge || natures[0]?.value || 'assignment',
            priority: task.priority || getDynamicPriorityFromDate(task.date, todayDay, priorities),
            priorityLocked: Boolean(task.priorityLocked),
            date: toIsoDayKey(toStartOfDay(task.date)) || toIsoDayKey(new Date())
        });
    };

    const handleSaveTaskEdit = (taskId) => {
        if (onUpdateUniversityTask) {
            onUpdateUniversityTask(taskId, editDraft);
        } else if (setTasks) {
            setTasks((previous) => previous.map((task) =>
                task.id === taskId
                    ? applyUniversityTaskDraft(task, editDraft, priorities)
                    : task
            ));
        }
        setEditingTaskId(null);
    };

    const handleCancelTaskEdit = () => {
        setEditingTaskId(null);
        setEditDraft({
            title: '',
            subject: '',
            badge: '',
            priority: 'medium',
            priorityLocked: false,
            date: ''
        });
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
                                    <PickerMenu
                                        className="cal-drawer-picker"
                                        label="Subject"
                                        value={quickSubject}
                                        options={subjects.map((subject) => ({
                                            value: subject,
                                            label: subject
                                        }))}
                                        onChange={(subject) => {
                                            setQuickSubject(subject);
                                            requestAnimationFrame(() => drawerInputRef.current?.focus());
                                        }}
                                    />

                                    <PickerMenu
                                        className="cal-drawer-picker"
                                        label="Task type"
                                        value={quickNature}
                                        options={natures.map((nature) => ({
                                            value: nature.value,
                                            label: nature.label
                                        }))}
                                        onChange={(nature) => {
                                            setQuickNature(nature);
                                            requestAnimationFrame(() => drawerInputRef.current?.focus());
                                        }}
                                    />
                                </div>

                                <div className="cal-drawer-input-row">
                                    <input
                                        ref={drawerInputRef}
                                        type="text"
                                        value={quickTitle}
                                        data-page-main-input="calendar"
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
                                    const prioSlug = String(
                                        task.priority || getDynamicPriorityFromDate(task.date, todayDay, priorities)
                                    ).toLowerCase();
                                    const prioLabel = capitalize(prioSlug);
                                    const subjectColor = getSubjectColor(task.subject, legendSubjects);
                                    const isEditing = editingTaskId === task.id;

                                    return (
                                        <div
                                            key={task.id}
                                            className={`task-item-card stoic-focus-card cal-dashboard-matched-card ${isEditing ? 'is-inline-editing' : ''}`}
                                            style={{
                                                borderLeftColor: subjectColor,
                                                '--subject-color': subjectColor
                                            }}
                                            tabIndex={isEditing ? -1 : 0}
                                            aria-label={`Task: ${task.title}`}
                                            aria-keyshortcuts="E"
                                            onKeyDown={(event) => {
                                                if (
                                                    event.target === event.currentTarget &&
                                                    event.key.toLowerCase() === 'e' &&
                                                    !event.altKey &&
                                                    !event.ctrlKey &&
                                                    !event.metaKey
                                                ) {
                                                    event.preventDefault();
                                                    handleStartTaskEdit(task);
                                                }
                                            }}
                                        >
                                            {isEditing ? (
                                                <UniversityTaskEditor
                                                    task={task}
                                                    draft={editDraft}
                                                    setDraft={setEditDraft}
                                                    subjects={subjects}
                                                    natures={natures}
                                                    priorities={priorities}
                                                    computeDynamicPriority={computeDynamicPriority}
                                                    onSave={handleSaveTaskEdit}
                                                    onCancel={handleCancelTaskEdit}
                                                    titleRef={editTitleRef}
                                                />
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
                                                                {getNatureLabel(task.badge)}
                                                            </span>
                                                            <MoreActionsMenu
                                                                label={`Actions for ${task.title}`}
                                                                items={[
                                                                    onMarkDone && {
                                                                        id: 'done',
                                                                        label: 'Mark completed',
                                                                        icon: Check,
                                                                        onSelect: (event) => onMarkDone(task, event)
                                                                    },
                                                                    {
                                                                        id: 'edit',
                                                                        label: 'Edit task',
                                                                        icon: Edit3,
                                                                        onSelect: () => handleStartTaskEdit(task)
                                                                    },
                                                                    onDeleteTask && {
                                                                        id: 'delete',
                                                                        label: 'Delete task',
                                                                        icon: Trash2,
                                                                        tone: 'is-danger',
                                                                        onSelect: () => onDeleteTask(task.id)
                                                                    }
                                                                ]}
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="task-details-box">
                                                        <div className="task-title">{task.title}</div>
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
                                                </>
                                            )}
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