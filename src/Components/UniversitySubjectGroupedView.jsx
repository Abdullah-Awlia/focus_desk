import React from 'react';
import {
    Check,
    Trash2,
    Edit3,
    Copy,
    MoreVertical,
    ChevronDown,
    Calendar,
    Tag,
    RotateCcw,
    Lock,
    BookOpen
} from 'lucide-react';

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
    openEditPicker,
    setOpenEditPicker,
    openCardMenuId,
    setOpenCardMenuId,
    editCalendarPos,
    setEditCalendarPos,
    handleToggleEditDatePicker,
    handleStartUniInlineEdit,
    handleCancelUniInlineEdit,
    handleSaveUniInlineEdit,
    handleDuplicateTask,
    handleDeleteTask,
    handleResetAllFilters,
    onMarkDone,
    onDragStart,
    onDragEnd,
    MiniCalendarPicker,
    getNatureIcon,
    getQuietPriorityTone,
    getSubjectColor,
    computeDynamicPriority,
    capitalize,
    shortSubjectLabel,
    autoResizeTextarea
}) {
    if (subjectGroups.length === 0) {
        return (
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
        );
    }

    return (
        <div className="subject-parent-grid cols-3">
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
    );
}