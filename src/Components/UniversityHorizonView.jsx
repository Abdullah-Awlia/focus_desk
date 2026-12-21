import React, { useState, useMemo, useCallback } from 'react';
import {
    Check,
    Trash2,
    Edit3,
    Copy,
    MoreVertical,
    ChevronDown,
    Lock,
    RotateCcw,
    Clock,
    Calendar,
    Inbox
} from 'lucide-react';

const groupTasksBySubject = (taskList, subjectColorMap, uniSubjects, getSubjectColor) => {
    const map = new Map();

    taskList.forEach((task) => {
        const subj = task.subject || 'General';
        if (!map.has(subj)) {
            map.set(subj, {
                subject: subj,
                color: subjectColorMap.get(subj) || getSubjectColor(subj, uniSubjects),
                tasks: []
            });
        }
        map.get(subj).tasks.push(task);
    });

    return Array.from(map.values());
};

export default function UniversityHorizonView({
    filteredAndSortedTasks,
    hasActiveFilters,
    todayStr,
    natureMap,
    priorityMap,
    subjectColorMap,
    uniSubjects,
    openCardMenuId,
    setOpenCardMenuId,
    handleStartUniInlineEdit,
    handleDuplicateTask,
    handleDeleteTask,
    handleResetAllFilters,
    onMarkDone,
    onDragStart,
    onDragEnd,
    getQuietPriorityTone,
    getSubjectColor,
    capitalize
}) {
    const [openTaskIds, setOpenTaskIds] = useState([]);

    const toggleTaskOpen = useCallback((taskId) => {
        setOpenTaskIds((prev) =>
            prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
        );
    }, []);

    const columns = useMemo(() => {
        const todayRaw = [];
        const weekRaw = [];
        const remainingRaw = [];

        filteredAndSortedTasks.forEach((task) => {
            const d = task.daysLeft;
            if (d !== null && d !== undefined && d <= 0) {
                todayRaw.push(task);
            } else if (d !== null && d !== undefined && d <= 7) {
                weekRaw.push(task);
            } else {
                remainingRaw.push(task);
            }
        });

        return [
            {
                key: 'today',
                title: 'Today',
                subtitle: 'Due today & overdue',
                icon: Clock,
                emptyText: 'No tasks for today.',
                count: todayRaw.length,
                subjectGroups: groupTasksBySubject(todayRaw, subjectColorMap, uniSubjects, getSubjectColor)
            },
            {
                key: 'week',
                title: 'This Week',
                subtitle: 'Scheduled in 1–7 days',
                icon: Calendar,
                emptyText: 'No tasks scheduled this week.',
                count: weekRaw.length,
                subjectGroups: groupTasksBySubject(weekRaw, subjectColorMap, uniSubjects, getSubjectColor)
            },
            {
                key: 'remaining',
                title: 'Remaining Tasks',
                subtitle: 'Scheduled later (>7 days)',
                icon: Inbox,
                emptyText: 'No remaining scheduled tasks.',
                count: remainingRaw.length,
                subjectGroups: groupTasksBySubject(remainingRaw, subjectColorMap, uniSubjects, getSubjectColor)
            }
        ];
    }, [filteredAndSortedTasks, subjectColorMap, uniSubjects, getSubjectColor]);

    if (filteredAndSortedTasks.length === 0) {
        return (
            <div className="empty-tasks-container">
                <p className="empty-tasks-text">
                    No tasks match your current search or filter.
                </p>
                {hasActiveFilters && (
                    <button
                        type="button"
                        className="empty-add-task-btn"
                        onClick={handleResetAllFilters}
                    >
                        <RotateCcw size={13} />
                        <span>Reset Filters</span>
                    </button>
                )}
            </div>
        );
    }

    const renderClosedTaskRow = (task) => {
        const matchedNature = natureMap.get(task.badge);
        const natureLabel = matchedNature ? matchedNature.label : capitalize(task.badge);
        const taskPriorityVal = task.effectivePriority || 'medium';
        const matchedPriority = priorityMap.get(taskPriorityVal);
        const priorityLabel = matchedPriority ? matchedPriority.label : capitalize(taskPriorityVal);
        const isOpen = openTaskIds.includes(task.id);
        const isMenuOpen = openCardMenuId === task.id;
        const dueDisplay = task.date || todayStr;
        const reminderSuffix = task.reminderText ? ` (${task.reminderText})` : '';
        const isOverdue = task.daysLeft !== null && task.daysLeft < 0;

        return (
            <div
                key={task.id}
                className={`subject-child-row ${isOpen ? 'is-revealed' : ''} ${isMenuOpen ? 'is-menu-open' : ''}`}
                draggable
                onDragStart={(event) => {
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
                        className={`subject-nature-trigger ${isOpen ? 'is-open' : ''}`}
                        onClick={() => toggleTaskOpen(task.id)}
                        aria-expanded={isOpen}
                    >
                        <span className="subject-nature-name">{natureLabel}</span>
                        <span className={`quiet-priority-label ${getQuietPriorityTone(taskPriorityVal)}`}>
                            {task.priorityLocked && <Lock size={9} />}
                            <span>{priorityLabel}</span>
                        </span>
                        <ChevronDown
                            size={14}
                            strokeWidth={2.2}
                            className={`subject-badge-chevron ${isOpen ? 'rotated' : ''}`}
                        />
                    </button>

                    <div className="task-card-menu-wrap">
                        <button
                            type="button"
                            className="task-card-menu-trigger"
                            aria-label="Task actions"
                            onClick={(e) => {
                                e.stopPropagation();
                                if (!isOpen) {
                                    toggleTaskOpen(task.id);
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

                {isOpen && (
                    <div className="subject-child-revealed-box animate-soft-reveal">
                        <span className="subject-revealed-eyebrow">Task Title</span>
                        <div className="subject-revealed-title">{task.title}</div>
                        <div className="subject-revealed-due-line">
                            <span className="subject-revealed-due-label">Due Date:</span>
                            <span className={`subject-child-due-tag ${isOverdue ? 'is-overdue' : ''}`}>
                                {dueDisplay}{reminderSuffix}
                            </span>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div
            className="horizon-three-col-grid"
            style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '12px',
                alignItems: 'start',
                width: '100%'
            }}
        >
            {columns.map((col) => {
                const IconComp = col.icon;

                return (
                    <div
                        key={col.key}
                        className={`horizon-column horizon-col-${col.key}`}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                            background: 'var(--bg-subtle)',
                            border: '1px solid var(--border-light)',
                            borderRadius: 'var(--radius-md)',
                            padding: '10px',
                            minWidth: 0
                        }}
                    >
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '6px',
                                paddingBottom: '6px',
                                borderBottom: '1px solid var(--border-light)'
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                                <IconComp size={13} style={{ color: 'var(--text-heading)', flexShrink: 0 }} />
                                <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-heading)' }}>
                                    {col.title}
                                </span>
                            </div>
                            <span className="subject-parent-count">{col.count}</span>
                        </div>

                        <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', marginTop: '-2px' }}>
                            {col.subtitle}
                        </div>

                        {col.subjectGroups.length === 0 ? (
                            <div
                                style={{
                                    padding: '16px 10px',
                                    textAlign: 'center',
                                    fontSize: '11px',
                                    color: 'var(--text-muted)',
                                    background: 'var(--bg-card)',
                                    border: '1px dashed var(--border-color)',
                                    borderRadius: 'var(--radius-sm)'
                                }}
                            >
                                {col.emptyText}
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {col.subjectGroups.map((group) => (
                                    <div
                                        key={`${col.key}-${group.subject}`}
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
                                        </div>

                                        <div className="subject-children-ledger">
                                            {group.tasks.map(renderClosedTaskRow)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}