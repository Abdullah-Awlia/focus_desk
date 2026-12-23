import React, { useState, useMemo, useCallback } from 'react';
import {
    Check,
    Trash2,
    Edit3,
    Copy,
    ChevronDown,
    Lock,
    RotateCcw,
    Clock,
    Calendar,
    Inbox
} from 'lucide-react';
import MoreActionsMenu from '../../../components/shared/MoreActionsMenu';
import UniversityTaskEditor from './UniversityTaskEditor';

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
    editingUniTaskId,
    editUniDraft,
    setEditUniDraft,
    editUniTitleRef,
    uniNatures,
    uniPriorities,
    computeDynamicPriority,
    handleCancelUniInlineEdit,
    handleSaveUniInlineEdit,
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
        const tomorrowRaw = [];
        const next14DaysRaw = [];
        const laterRaw = [];

        filteredAndSortedTasks.forEach((task) => {
            const d = task.daysLeft;
            if (d !== null && d !== undefined && d <= 0) {
                todayRaw.push(task);
            } else if (d === 1) {
                tomorrowRaw.push(task);
            } else if (d !== null && d !== undefined && d <= 14) {
                next14DaysRaw.push(task);
            } else {
                laterRaw.push(task);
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
                key: 'tomorrow',
                title: 'Tomorrow',
                subtitle: 'Due tomorrow',
                icon: Calendar,
                emptyText: 'No tasks due tomorrow.',
                count: tomorrowRaw.length,
                subjectGroups: groupTasksBySubject(tomorrowRaw, subjectColorMap, uniSubjects, getSubjectColor)
            },
            {
                key: 'next-14-days',
                title: 'Next 14 Days',
                subtitle: 'Due in 2–14 days',
                icon: Calendar,
                emptyText: 'No tasks due in the next 14 days.',
                count: next14DaysRaw.length,
                subjectGroups: groupTasksBySubject(next14DaysRaw, subjectColorMap, uniSubjects, getSubjectColor)
            },
            {
                key: 'later',
                title: 'Later',
                subtitle: 'Due in 15+ days or without a date',
                icon: Inbox,
                emptyText: 'No later or undated tasks.',
                count: laterRaw.length,
                subjectGroups: groupTasksBySubject(laterRaw, subjectColorMap, uniSubjects, getSubjectColor)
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
        const isEditing = editingUniTaskId === task.id;
        const dueDisplay = task.date || todayStr;
        const reminderSuffix = task.reminderText ? ` (${task.reminderText})` : '';
        const isOverdue = task.daysLeft !== null && task.daysLeft < 0;

        return (
            <div
                key={task.id}
                className={`subject-child-row ${isOpen ? 'is-revealed' : ''} ${isEditing ? 'is-editing' : ''}`}
                draggable={!isEditing}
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
                        setOpenTaskIds((previous) =>
                            previous.includes(task.id) ? previous : [...previous, task.id]
                        );
                        handleStartUniInlineEdit(task);
                    }
                }}
                onDragStart={(event) => {
                    if (isEditing) {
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

                    <MoreActionsMenu
                        label={`Actions for ${task.title}`}
                        items={[
                            { id: 'done', label: 'Mark completed', icon: Check, onSelect: (event) => onMarkDone(task, event) },
                            {
                                id: 'edit',
                                label: 'Edit task',
                                icon: Edit3,
                                onSelect: () => {
                                    setOpenTaskIds((previous) =>
                                        previous.includes(task.id) ? previous : [...previous, task.id]
                                    );
                                    handleStartUniInlineEdit(task);
                                }
                            },
                            { id: 'duplicate', label: 'Duplicate task', icon: Copy, onSelect: () => handleDuplicateTask(task) },
                            { id: 'delete', label: 'Delete task', icon: Trash2, tone: 'is-danger', onSelect: () => handleDeleteTask(task.id) }
                        ]}
                        className="subject-task-actions"
                    />
                </div>

                {isOpen && (
                    <div className="subject-child-revealed-box animate-soft-reveal">
                        {isEditing ? (
                            <UniversityTaskEditor
                                task={task}
                                draft={editUniDraft}
                                setDraft={setEditUniDraft}
                                subjects={uniSubjects}
                                natures={uniNatures}
                                priorities={uniPriorities}
                                computeDynamicPriority={computeDynamicPriority}
                                onSave={handleSaveUniInlineEdit}
                                onCancel={handleCancelUniInlineEdit}
                                titleRef={editUniTitleRef}
                            />
                        ) : (
                            <>
                                <span className="subject-revealed-eyebrow">Task title</span>
                                <div className="subject-revealed-title">{task.title}</div>
                                <div className="subject-revealed-due-line">
                                    <span className="subject-revealed-due-label">Due date:</span>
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
    };

    return (
        <div
            className="horizon-three-col-grid"
        >
            {columns.map((col) => {
                const IconComp = col.icon;

                return (
                    <div
                        key={col.key}
                        className={`horizon-column horizon-col-${col.key}`}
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