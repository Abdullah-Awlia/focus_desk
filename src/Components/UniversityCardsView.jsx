import React from 'react';
import {
    Plus,
    Check,
    Trash2,
    Edit3,
    Copy,
    MoreVertical,
    ChevronDown,
    Calendar,
    RotateCcw,
    Lock
} from 'lucide-react';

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
    autoResizeTextarea
}) {
    if (filteredAndSortedTasks.length === 0) {
        return (
            <div className="empty-tasks-container">
                <p className="empty-tasks-text">
                    {tasks.length === 0
                        ? 'No tasks yet. Type above to add your first university task.'
                        : `0 of ${tasks.length} tasks match your current search or filter.`}
                </p>

                {tasks.length === 0 ? (
                    <button
                        type="button"
                        className="empty-add-task-btn"
                        onClick={() => quickInputRef.current?.focus()}
                    >
                        <Plus size={15} />
                        <span>Focus Task Input</span>
                    </button>
                ) : (
                    hasActiveFilters && (
                        <button
                            type="button"
                            className="empty-add-task-btn"
                            onClick={handleResetAllFilters}
                        >
                            <RotateCcw size={13} />
                            <span>Reset Filters</span>
                        </button>
                    )
                )}
            </div>
        );
    }

    return (
        <div className="tasks-grid-wrapped cols-3">
            {filteredAndSortedTasks.map((task) => {
                const matchedNature = natureMap.get(task.badge);
                const displayBadgeLabel = matchedNature ? matchedNature.label : capitalize(task.badge);

                const taskPriorityVal = task.effectivePriority || 'medium';
                const matchedPriority = priorityMap.get(taskPriorityVal);
                const displayPriorityLabel = matchedPriority ? matchedPriority.label : capitalize(taskPriorityVal);

                const isEditingThis = editingUniTaskId === task.id;
                const isMenuOpen = openCardMenuId === task.id;
                const subjectChoices = uniSubjects.includes(task.subject)
                    ? uniSubjects
                    : (task.subject ? [task.subject, ...uniSubjects] : uniSubjects);
                const editNatureLabel =
                    natureMap.get(editUniDraft.badge)?.label ||
                    capitalize(editUniDraft.badge);

                const editPriorityObj =
                    priorityMap.get(editUniDraft.priority) || {
                        label: capitalize(editUniDraft.priority || 'medium'),
                        value: editUniDraft.priority || 'medium'
                    };

                const dueDisplay = task.date || todayStr;
                const reminderSuffix = task.reminderText ? ` (${task.reminderText})` : '';
                const isOverdue = task.daysLeft !== null && task.daysLeft < 0;

                const activeSubject = isEditingThis ? editUniDraft.subject : task.subject;
                const subjectColor =
                    subjectColorMap.get(activeSubject) ||
                    getSubjectColor(activeSubject, uniSubjects);

                return (
                    <div
                        key={task.id}
                        className={`task-item-card stoic-focus-card ${isEditingThis ? 'is-inline-editing' : ''} ${isMenuOpen ? 'is-menu-open' : ''}`}
                        style={{
                            borderLeftColor: subjectColor,
                            '--subject-color': subjectColor
                        }}
                        draggable={!isEditingThis}
                        onDragStart={(event) => {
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
                                                setOpenEditPicker((prev) => (prev === 'subject' ? null : 'subject'))
                                            }
                                        >
                                            <span
                                                className="cal-task-dot"
                                                style={{ backgroundColor: subjectColor }}
                                            />
                                            <span>{editUniDraft.subject}</span>
                                            <ChevronDown size={11} />
                                        </button>

                                        {openEditPicker === 'subject' && (
                                            <div className="uni-quick-popover">
                                                <div className="uni-quick-popover-title">Subject</div>
                                                {subjectChoices.map((sub) => (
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

                                    <div className="task-top-meta">
                                        <div className="uni-quick-chip-wrap">
                                            <button
                                                type="button"
                                                className="task-type-label"
                                                onClick={() =>
                                                    setOpenEditPicker((prev) => (prev === 'nature' ? null : 'nature'))
                                                }
                                            >
                                                <span>{editNatureLabel}</span>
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
                                    </div>
                                </div>

                                <div className="task-details-box">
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

                                    <div className="task-meta-footer">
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
                                                className={`quiet-priority-label ${getQuietPriorityTone(editPriorityObj.value)}`}
                                                onClick={() =>
                                                    setOpenEditPicker((prev) => (prev === 'priority' ? null : 'priority'))
                                                }
                                            >
                                                <span>{editPriorityObj.label}</span>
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
                                </div>
                            </>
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
                                            {displayBadgeLabel}
                                        </span>

                                        <div className="task-card-menu-wrap">
                                            <button
                                                type="button"
                                                className="task-card-menu-trigger"
                                                aria-label="Task actions"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setOpenCardMenuId((prev) => (prev === task.id ? null : task.id));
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
                                </div>

                                <div className="task-details-box">
                                    <div className="task-title">
                                        {task.title}
                                    </div>

                                    <div className="task-calm-meta-row">
                                        <span className={`task-calm-deadline ${isOverdue ? 'is-overdue' : ''}`}>
                                            Due {dueDisplay}{reminderSuffix}
                                        </span>

                                        <span
                                            className={`quiet-priority-label ${getQuietPriorityTone(taskPriorityVal)}`}
                                            title={task.priorityLocked ? 'Locked priority' : 'Automatic priority from due date'}
                                        >
                                            {task.priorityLocked && <Lock size={10} />}
                                            <span>{displayPriorityLabel}</span>
                                        </span>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                );
            })}
        </div>
    );
}