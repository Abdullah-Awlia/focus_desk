import React, { useState, useEffect } from 'react';
import { X, CheckSquare, Calendar, GraduationCap, Sparkles, Check, Trash2 } from 'lucide-react';
import './UnifiedTaskModal.css';

const streamlinedSubjects = [
    "App. of Info. & Comm. Tech.",
    "Prog Fundamentals",
    "Applied Physics",
    "Functional English",
    "Pak Studies",
    "Islamic Studies"
];

// Update line 13:
const universityBadgeTypes = ['assignment', 'quiz', 'revise', 'exam', 'presentation', 'project', 'lab'];

export default function UnifiedTaskModal({
    isOpen,
    onClose,
    initialMode = 'university',
    initialDate = '',
    calendarDate = null, // Prop specifically for calendar day clicks
    editingTask = null,
    tasks = [],
    onSaveUniversityTask,
    onSaveRoutineTask,
    onMarkDone,
    onDeleteTask
}) {
    const isCalendarMode = Boolean(calendarDate);
    const activeDate = calendarDate || initialDate;

    const [taskType, setTaskType] = useState(initialMode);
    const [title, setTitle] = useState('');
    const [taskDate, setTaskDate] = useState('');

    const [selectedSubject, setSelectedSubject] = useState(streamlinedSubjects[0]);
    const [badgeType, setBadgeType] = useState('assignment');
    const [selectedCategory, setSelectedCategory] = useState('Development');

    const routineCategories = ['Routine', 'Development', 'Leadership', 'Learning', 'Writing', 'Namaz', 'Reminder', 'Think'];

    useEffect(() => {
        if (isOpen) {
            if (editingTask) {
                setTaskType('university');
                setTitle(editingTask.title || '');
                setSelectedSubject(editingTask.subject || streamlinedSubjects[0]);
                setBadgeType(editingTask.badge || 'assignment');
                setTaskDate(editingTask.date || '');
            } else {
                setTaskType(initialMode);
                setTitle('');
                setSelectedSubject(streamlinedSubjects[0]);
                setBadgeType('assignment');
                setSelectedCategory('Development');
                const todayFormatted = activeDate || new Date().toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                });
                setTaskDate(todayFormatted);
            }
        }
    }, [isOpen, initialMode, activeDate, editingTask]);

    const capitalize = (str) => (str ? str.charAt(0).toUpperCase() + str.slice(1) : '');

    const handleSetToday = () => {
        const todayFormatted = new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
        setTaskDate(todayFormatted);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim()) return;

        if (taskType === 'university') {
            const newTask = {
                id: editingTask ? editingTask.id : Date.now(),
                subject: selectedSubject,
                title: title.trim(),
                badge: badgeType,
                date: taskDate
            };
            if (onSaveUniversityTask) onSaveUniversityTask(newTask, Boolean(editingTask));
        } else {
            const newRoutineTask = {
                id: Date.now(),
                text: title.trim(),
                category: selectedCategory,
                done: false,
                date: taskDate,
                repeat: 'none',
                subtasks: []
            };
            if (onSaveRoutineTask) onSaveRoutineTask(newRoutineTask);
        }

        if (!isCalendarMode && !editingTask) {
            onClose();
        } else if (isCalendarMode) {
            setTitle(''); // Clear input for quick consecutive additions on the same day
        } else {
            onClose();
        }
    };

    if (!isOpen) return null;

    // Filter tasks that match the active calendar date robustly
    const scheduledTasksForDate = tasks.filter(t => {
        if (!t.date || !taskDate) return false;
        const normalize = (str) => str.toLowerCase().replace(/,/g, '').replace(/\s+/g, ' ').trim();
        return normalize(t.date).includes(normalize(taskDate)) || normalize(taskDate).includes(normalize(t.date));
    });

    return (
        <div className="fullscreen-blur-overlay" onClick={onClose}>
            {isCalendarMode ? (
                /* Two-Column Split View Modal for Calendar Days */
                <div className="cal-day-menu-card" onClick={(e) => e.stopPropagation()} style={{ width: 'min(900px, 94vw)', maxWidth: '900px' }}>
                    <div className="cal-day-menu-header" style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '16px' }}>
                        <div className="fab-modal-title" style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                            <GraduationCap size={20} />
                            <h3>Schedule & Tasks — {taskDate}</h3>
                        </div>
                        <button type="button" className="fab-close-btn" onClick={onClose}>
                            <X size={16} />
                        </button>
                    </div>

                    <div className="cal-day-split-body" style={{ marginTop: '8px' }}>
                        {/* Left Column: Scheduled Tasks List */}
                        <div className="cal-day-tasks-column">
                            <div className="form-group-label">Scheduled Tasks ({scheduledTasksForDate.length})</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '380px', overflowY: 'auto', paddingRight: '4px' }}>
                                {scheduledTasksForDate.length === 0 ? (
                                    <div className="empty-tasks-container" style={{ padding: '40px 16px' }}>
                                        <p className="empty-tasks-text">No university tasks scheduled for this date.</p>
                                    </div>
                                ) : (
                                    scheduledTasksForDate.map(task => (
                                        <div key={task.id} className="cal-day-task-item">
                                            <div style={{ minWidth: 0 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                                                    <span className={`badge-pill badge-${task.badge}`} style={{ fontSize: '10px' }}>
                                                        {capitalize(task.badge)}
                                                    </span>
                                                    <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)' }}>
                                                        {task.subject}
                                                    </span>
                                                </div>
                                                <div style={{ fontSize: '12.5px', fontWeight: 750, color: 'var(--text-heading)' }}>
                                                    {task.title}
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                                                {onMarkDone && (
                                                    <button
                                                        type="button"
                                                        className="mark-done-btn"
                                                        onClick={() => onMarkDone(task)}
                                                        title="Mark Done"
                                                    >
                                                        <Check size={14} />
                                                    </button>
                                                )}
                                                {onDeleteTask && (
                                                    <button
                                                        type="button"
                                                        className="delete-task-btn"
                                                        onClick={() => onDeleteTask(task.id)}
                                                        title="Delete Task"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Right Column: Task Creation Form (University Only) */}
                        <form onSubmit={handleSubmit} className="fab-form" style={{ gap: '10px' }}>
                            <div className="form-group-label">Select Subject</div>
                            <div className="fab-subject-pills">
                                {streamlinedSubjects.map((sub) => (
                                    <button
                                        key={sub}
                                        type="button"
                                        className={`subject-pill-option ${selectedSubject === sub ? 'active' : ''}`}
                                        onClick={() => setSelectedSubject(sub)}
                                        style={{ fontSize: '10px', padding: '4px 8px' }}
                                    >
                                        {sub}
                                    </button>
                                ))}
                            </div>

                            <div className="form-group-label" style={{ marginTop: '4px' }}>Task Title</div>
                            <input
                                type="text"
                                placeholder="Enter task title..."
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                                className="fab-input"
                                autoFocus
                            />

                            <div className="form-group-label" style={{ marginTop: '4px' }}>
                                <span>Schedule Date</span>
                                <button type="button" className="today-quick-btn" onClick={handleSetToday}>Today</button>
                            </div>

                            <div className="fab-datetime-row">
                                <div className="fab-date-picker-wrap" style={{ width: '100%' }}>
                                    <Calendar size={14} className="date-icon" />
                                    <input
                                        type="text"
                                        value={taskDate}
                                        onChange={(e) => setTaskDate(e.target.value)}
                                        required
                                        className="fab-date-input"
                                    />
                                </div>
                            </div>

                            <div className="form-group-label" style={{ marginTop: '4px' }}>Nature of Task</div>
                            <div className="badge-selector">
                                {universityBadgeTypes.map((b) => (
                                    <button
                                        key={b}
                                        type="button"
                                        className={`badge-option ${badgeType === b ? 'selected-' + b : ''}`}
                                        onClick={() => setBadgeType(b)}
                                        style={{ fontSize: '10px', padding: '4px 8px' }}
                                    >
                                        {capitalize(b)}
                                    </button>
                                ))}
                            </div>

                            <button type="submit" className="fab-submit-btn" style={{ marginTop: '10px' }}>
                                <CheckSquare size={16} /> Save Task
                            </button>
                        </form>
                    </div>
                </div>
            ) : (
                /* Standard Single-Column FAB Modal */
                <div className="fab-modal-card" onClick={(e) => e.stopPropagation()}>
                    <div className="fab-modal-header">
                        <div className="fab-modal-title">
                            <CheckSquare size={18} />
                            <h3>{editingTask ? 'Edit University Task' : 'Create New Task'}</h3>
                        </div>
                        <button type="button" className="fab-close-btn" onClick={onClose}>
                            <X size={16} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="fab-form">
                        {!editingTask && (
                            <div className="unified-mode-selector">
                                <button
                                    type="button"
                                    className={`unified-mode-btn ${taskType === 'university' ? 'active' : ''}`}
                                    onClick={() => setTaskType('university')}
                                >
                                    <GraduationCap size={15} /> University Task
                                </button>
                                <button
                                    type="button"
                                    className={`unified-mode-btn ${taskType === 'routine' ? 'active' : ''}`}
                                    onClick={() => setTaskType('routine')}
                                >
                                    <Sparkles size={15} /> Daily Routine Task
                                </button>
                            </div>
                        )}

                        <div className="form-group-label" style={{ marginTop: '12px' }}>Title</div>
                        <input
                            type="text"
                            placeholder="Enter task title..."
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            className="fab-input"
                            autoFocus
                        />

                        {taskType === 'university' ? (
                            <>
                                <div className="form-group-label" style={{ marginTop: '12px' }}>Select Subject</div>
                                <div className="fab-subject-pills">
                                    {streamlinedSubjects.map((sub) => (
                                        <button
                                            key={sub}
                                            type="button"
                                            className={`subject-pill-option ${selectedSubject === sub ? 'active' : ''}`}
                                            onClick={() => setSelectedSubject(sub)}
                                        >
                                            {sub}
                                        </button>
                                    ))}
                                </div>

                                <div className="form-group-label" style={{ marginTop: '12px' }}>Nature of Task</div>
                                <div className="badge-selector">
                                    {universityBadgeTypes.map((b) => (
                                        <button
                                            key={b}
                                            type="button"
                                            className={`badge-option ${badgeType === b ? 'selected-' + b : ''}`}
                                            onClick={() => setBadgeType(b)}
                                        >
                                            {capitalize(b)}
                                        </button>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="form-group-label" style={{ marginTop: '12px' }}>Routine Category</div>
                                <div className="fab-subject-pills">
                                    {routineCategories.map((cat) => (
                                        <button
                                            key={cat}
                                            type="button"
                                            className={`subject-pill-option ${selectedCategory === cat ? 'active' : ''}`}
                                            onClick={() => setSelectedCategory(cat)}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}

                        <div className="form-group-label" style={{ marginTop: '12px' }}>
                            <span>Schedule Date</span>
                            <button type="button" className="today-quick-btn" onClick={handleSetToday}>Today</button>
                        </div>

                        <div className="fab-datetime-row">
                            <div className="fab-date-picker-wrap" style={{ width: '100%' }}>
                                <Calendar size={14} className="date-icon" />
                                <input
                                    type="text"
                                    value={taskDate}
                                    onChange={(e) => setTaskDate(e.target.value)}
                                    required
                                    className="fab-date-input"
                                    placeholder="Dec 4, 2026"
                                />
                            </div>
                        </div>

                        <button type="submit" className="fab-submit-btn" style={{ marginTop: '16px' }}>
                            <CheckSquare size={16} /> {editingTask ? 'Update Task' : 'Save Task'}
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}
