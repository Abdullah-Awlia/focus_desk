import React from 'react';
import { Check, Copy, Edit3, Lock, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { getQuietPriorityTone } from '../../../utils/text';
import MoreActionsMenu from '../../../components/shared/MoreActionsMenu';
import UniversityTaskEditor from './UniversityTaskEditor';

export default function UniversityCardsView({
    tasks,
    filteredAndSortedTasks,
    hasActiveFilters,
    todayStr,
    natureMap,
    priorityMap,
    subjectColorMap,
    uniSubjects,
    uniNatures,
    uniPriorities,
    editingUniTaskId,
    editUniDraft,
    setEditUniDraft,
    editUniTitleRef,
    quickInputRef,
    handleStartUniInlineEdit,
    handleCancelUniInlineEdit,
    handleSaveUniInlineEdit,
    handleDuplicateTask,
    handleDeleteTask,
    handleResetAllFilters,
    onMarkDone,
    onDragStart,
    onDragEnd,
    getSubjectColor,
    computeDynamicPriority,
    capitalize
}) {
    if (filteredAndSortedTasks.length === 0) {
        return (
            <div className="empty-tasks-container">
                <p className="empty-tasks-text">
                    {tasks.length === 0
                        ? 'No tasks yet. Add one above to get started.'
                        : `0 of ${tasks.length} tasks match your current search or filter.`}
                </p>
                {tasks.length === 0 ? (
                    <button
                        type="button"
                        className="empty-add-task-btn"
                        onClick={() => quickInputRef.current?.focus()}
                    >
                        <Plus size={15} />
                        <span>Focus task input</span>
                    </button>
                ) : (
                    hasActiveFilters && (
                        <button
                            type="button"
                            className="empty-add-task-btn"
                            onClick={handleResetAllFilters}
                        >
                            <RotateCcw size={13} />
                            <span>Reset filters</span>
                        </button>
                    )
                )}
            </div>
        );
    }

    return (
        <div className="tasks-grid-wrapped cols-3">
            {filteredAndSortedTasks.map((task) => {
                const isEditing = editingUniTaskId === task.id;
                const natureLabel = natureMap.get(task.badge)?.label || capitalize(task.badge);
                const priorityValue = task.effectivePriority || 'medium';
                const priorityLabel = priorityMap.get(priorityValue)?.label || capitalize(priorityValue);
                const subjectColor = subjectColorMap.get(task.subject) || getSubjectColor(task.subject, uniSubjects);
                const isOverdue = task.daysLeft !== null && task.daysLeft < 0;

                return (
                    <article
                        key={task.id}
                        className={`task-item-card stoic-focus-card ${isEditing ? 'is-inline-editing' : ''}`}
                        style={{ borderLeftColor: subjectColor, '--subject-color': subjectColor }}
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
                            onDragStart?.();
                        }}
                        onDragEnd={() => onDragEnd?.()}
                    >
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
                                <div className="task-item-top">
                                    <span className="task-subject-badge">
                                        <span className="cal-task-dot" style={{ backgroundColor: subjectColor }} />
                                        <span>{task.subject}</span>
                                    </span>
                                    <div className="task-top-meta">
                                        <span className="task-type-label">{natureLabel}</span>
                                        <MoreActionsMenu
                                            label={`Actions for ${task.title}`}
                                            items={[
                                                { id: 'done', label: 'Mark completed', icon: Check, onSelect: (event) => onMarkDone(task, event) },
                                                { id: 'edit', label: 'Edit task', icon: Edit3, onSelect: () => handleStartUniInlineEdit(task) },
                                                { id: 'duplicate', label: 'Duplicate task', icon: Copy, onSelect: () => handleDuplicateTask(task) },
                                                { id: 'delete', label: 'Delete task', icon: Trash2, tone: 'is-danger', onSelect: () => handleDeleteTask(task.id) }
                                            ]}
                                        />
                                    </div>
                                </div>

                                <div className="task-details-box">
                                    <div className="task-title">{task.title}</div>
                                    <div className="task-calm-meta-row">
                                        <span className={`task-calm-deadline ${isOverdue ? 'is-overdue' : ''}`}>
                                            Due {task.date || todayStr}
                                            {task.reminderText ? ` (${task.reminderText})` : ''}
                                        </span>
                                        <span
                                            className={`quiet-priority-label ${getQuietPriorityTone(priorityValue)}`}
                                            title={task.priorityLocked ? 'Manual priority' : 'Automatic priority from due date'}
                                        >
                                            {task.priorityLocked && <Lock size={10} />}
                                            <span>{priorityLabel}</span>
                                        </span>
                                    </div>
                                </div>
                            </>
                        )}
                    </article>
                );
            })}
        </div>
    );
}
