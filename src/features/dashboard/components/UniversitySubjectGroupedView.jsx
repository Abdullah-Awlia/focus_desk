import React from 'react';
import {
    Check,
    ChevronDown,
    Copy,
    Edit3,
    Lock,
    RotateCcw,
    Trash2
} from 'lucide-react';
import MoreActionsMenu from '../../../components/shared/MoreActionsMenu';
import UniversityTaskEditor from './UniversityTaskEditor';

export default function UniversitySubjectGroupedView({
    subjectGroups,
    groupedColumns,
    todayStr,
    natureMap,
    priorityMap,
    subjectColorMap,
    uniSubjects,
    uniNatures,
    uniPriorities,
    revealedTaskIds,
    toggleRevealTaskTitle,
    editingUniTaskId,
    editUniDraft,
    setEditUniDraft,
    editUniTitleRef,
    handleStartUniInlineEdit,
    handleCancelUniInlineEdit,
    handleSaveUniInlineEdit,
    handleDuplicateTask,
    handleDeleteTask,
    handleResetAllFilters,
    onMarkDone,
    onDragStart,
    onDragEnd,
    getQuietPriorityTone,
    getSubjectColor,
    computeDynamicPriority,
    capitalize
}) {
    if (subjectGroups.length === 0) {
        return (
            <div className="empty-tasks-container">
                <p className="empty-tasks-text">No subjects or tasks match the selected week filter.</p>
                <button type="button" className="empty-add-task-btn" onClick={handleResetAllFilters}>
                    <RotateCcw size={13} />
                    <span>Reset filters</span>
                </button>
            </div>
        );
    }

    const renderTask = (task) => {
        const isRevealed = revealedTaskIds.includes(task.id);
        const isEditing = editingUniTaskId === task.id;
        const priority = task.effectivePriority || 'medium';
        const natureLabel = natureMap.get(task.badge)?.label || capitalize(task.badge);
        const priorityLabel = priorityMap.get(priority)?.label || capitalize(priority);
        const isOverdue = task.daysLeft !== null && task.daysLeft < 0;
        const startEditingTask = () => {
            if (!isRevealed) toggleRevealTaskTitle(task.id);
            handleStartUniInlineEdit(task);
        };

        return (
            <article
                key={task.id}
                className={`subject-child-row ${isRevealed ? 'is-revealed' : ''} ${isEditing ? 'is-editing' : ''}`}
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
                        startEditingTask();
                    }
                }}
                onDragStart={(event) => {
                    if (isEditing) {
                        event.preventDefault();
                        return;
                    }
                    event.dataTransfer.setData('text/plain', task.id.toString());
                    event.dataTransfer.effectAllowed = 'move';
                    onDragStart?.();
                }}
                onDragEnd={() => onDragEnd?.()}
            >
                <div className="subject-child-main-line">
                    <button
                        type="button"
                        className={`subject-nature-trigger ${isRevealed ? 'is-open' : ''}`}
                        onClick={() => toggleRevealTaskTitle(task.id)}
                        aria-expanded={isRevealed}
                        aria-label={`${isRevealed ? 'Hide' : 'Show'} details for ${task.title}`}
                    >
                        <span className="subject-nature-name">{natureLabel}</span>
                        <span className={`quiet-priority-label ${getQuietPriorityTone(priority)}`}>
                            {task.priorityLocked && <Lock size={9} />}
                            <span>{priorityLabel}</span>
                        </span>
                        <ChevronDown
                            size={14}
                            strokeWidth={2.2}
                            className={`subject-badge-chevron ${isRevealed ? 'rotated' : ''}`}
                        />
                    </button>

                    <MoreActionsMenu
                        label={`Actions for ${task.title}`}
                        items={[
                            { id: 'done', label: 'Mark completed', icon: Check, onSelect: (event) => onMarkDone(task, event) },
                            { id: 'edit', label: 'Edit task', icon: Edit3, onSelect: startEditingTask },
                            { id: 'duplicate', label: 'Duplicate task', icon: Copy, onSelect: () => handleDuplicateTask(task) },
                            { id: 'delete', label: 'Delete task', icon: Trash2, tone: 'is-danger', onSelect: () => handleDeleteTask(task.id) }
                        ]}
                        className="subject-task-actions"
                    />
                </div>

                {isRevealed && (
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
                                        {task.date || todayStr}
                                        {task.reminderText ? ` (${task.reminderText})` : ''}
                                    </span>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </article>
        );
    };

    return (
        <div className="subject-parent-grid cols-3">
            {groupedColumns.map((column, columnIndex) => (
                <div key={`subject-column-${columnIndex}`} className="subject-column-stack">
                    {column.map((group) => {
                        const nearestDaysLeft = group.nearestTask?.daysLeft ?? null;
                        const nearestOverdue = nearestDaysLeft !== null && nearestDaysLeft < 0;
                        const groupColor = subjectColorMap.get(group.subject) ||
                            getSubjectColor(group.subject, uniSubjects);

                        return (
                            <section
                                key={group.subject}
                                className="subject-parent-card"
                                style={{ borderLeftColor: groupColor, '--subject-color': groupColor }}
                            >
                                <header className="subject-parent-header">
                                    <div className="subject-parent-title-wrap">
                                        <span className="task-subject-badge subject-parent-badge">
                                            <span className="cal-task-dot" style={{ backgroundColor: groupColor }} />
                                            <span>{group.subject}</span>
                                        </span>
                                        <span className="subject-parent-count">
                                            {group.tasks.length} {group.tasks.length === 1 ? 'task' : 'tasks'}
                                        </span>
                                    </div>
                                    <div className="subject-parent-nearest-due">
                                        {group.nearestTask ? (
                                            <>
                                                <span className="subject-nearest-label">Nearest due</span>
                                                <span className={`subject-nearest-value ${nearestOverdue ? 'is-overdue' : ''}`}>
                                                    {group.nearestTask.date || todayStr}
                                                    {group.nearestTask.reminderText ? ` · ${group.nearestTask.reminderText}` : ''}
                                                </span>
                                            </>
                                        ) : (
                                            <span className="subject-nearest-empty">No tasks</span>
                                        )}
                                    </div>
                                </header>
                                {group.tasks.length > 0 && (
                                    <div className="subject-children-ledger">
                                        {group.tasks.map(renderTask)}
                                    </div>
                                )}
                            </section>
                        );
                    })}
                </div>
            ))}
        </div>
    );
}
