import React, { useMemo, useState } from 'react';
import { X, Check, Edit3, Trash2 } from 'lucide-react';
import MoreActionsMenu from '../../../components/shared/MoreActionsMenu';
import useTaskTaxonomy from '../../../hooks/useTaskTaxonomy';
import { computeDynamicPriority } from '../taskModel';
import { toIsoDayKey, toStartOfDay } from '../../../utils/dates';
import UniversityTaskEditor from './UniversityTaskEditor';

const WeeklyScheduleDock = React.memo(function WeeklyScheduleDock({
    dockWeekOffset,
    setDockWeekOffset,
    dockWeekDays,
    dockRangeLabel,
    dockDrawerDayIso,
    activeDrawerDay,
    setDockDrawerDayIso,
    dockAppliedFilter,
    onApplyDockFilter,
    onMarkDone,
    onDeleteTask,
    onUpdateUniversityTask,
    subjectColorMap,
    shortSubjectLabel
}) {
    const [editingTaskId, setEditingTaskId] = useState(null);
    const [editDraft, setEditDraft] = useState(null);
    const { subjects, natures, priorities } = useTaskTaxonomy();
    const appliedWeekNoDay = useMemo(
        () =>
            Boolean(
                dockAppliedFilter &&
                dockAppliedFilter.weekOffset === dockWeekOffset &&
                !dockAppliedFilter.dayIso
            ),
        [dockAppliedFilter, dockWeekOffset]
    );

    const startEditingTask = (task) => {
        setEditingTaskId(task.id);
        setEditDraft({
            title: task.title || '',
            subject: task.subject || subjects[0] || 'General',
            badge: task.badge || natures[0]?.value || 'assignment',
            priority: task.effectivePriority || task.priority || 'medium',
            priorityLocked: Boolean(task.priorityLocked),
            date: toIsoDayKey(toStartOfDay(task.date)) || toIsoDayKey(new Date())
        });
    };

    const cancelEditingTask = () => {
        setEditingTaskId(null);
        setEditDraft(null);
    };

    const saveEditingTask = (taskId) => {
        if (!editDraft?.title.trim()) return;
        onUpdateUniversityTask?.(taskId, editDraft);
        cancelEditingTask();
    };

    return (
        <div className="week-dock-shell" aria-label="7-day week dock">
            {activeDrawerDay && (
                <div
                    className="week-dock-soft-drawer animate-soft-reveal"
                    role="dialog"
                    aria-label={`Tasks for ${activeDrawerDay.formattedDate}`}
                >
                    <div className="week-dock-drawer-header">
                        <div>
                            <div className="week-dock-drawer-title">
                                {activeDrawerDay.weekdayShort}, {activeDrawerDay.formattedDate}
                            </div>
                            <div className="week-dock-drawer-sub">
                                {activeDrawerDay.dayTasks.length}{' '}
                                {activeDrawerDay.dayTasks.length === 1 ? 'task' : 'tasks'} scheduled
                            </div>
                        </div>

                        <div className="week-dock-drawer-actions">
                            <button
                                type="button"
                                className="week-dock-apply-btn"
                                onClick={() => onApplyDockFilter(dockWeekOffset, activeDrawerDay.isoKey)}
                            >
                                <span>Filter Day on Board</span>
                            </button>
                            <button
                                type="button"
                                className="week-dock-drawer-close"
                                onClick={() => setDockDrawerDayIso(null)}
                                aria-label="Close day drawer"
                            >
                                <X size={13} />
                            </button>
                        </div>
                    </div>

                    <div className="week-dock-drawer-list">
                        {activeDrawerDay.dayTasks.length === 0 ? (
                            <div className="week-dock-drawer-empty">No university tasks due on this day.</div>
                        ) : (
                            activeDrawerDay.dayTasks.map((dt) => (
                                <div
                                    key={dt.id}
                                    className={`week-dock-drawer-item ${editingTaskId === dt.id ? 'is-editing' : ''}`}
                                >
                                    {editingTaskId === dt.id && editDraft ? (
                                        <UniversityTaskEditor
                                            task={dt}
                                            draft={editDraft}
                                            setDraft={setEditDraft}
                                            subjects={subjects}
                                            natures={natures}
                                            priorities={priorities}
                                            computeDynamicPriority={computeDynamicPriority}
                                            onSave={saveEditingTask}
                                            onCancel={cancelEditingTask}
                                        />
                                    ) : (
                                        <>
                                            <span
                                                className="cal-task-dot"
                                                style={{ backgroundColor: subjectColorMap?.get(dt.subject) }}
                                            />
                                            <span className="week-dock-drawer-subj">{shortSubjectLabel(dt.subject)}</span>
                                            <span className="week-dock-drawer-item-title">{dt.title}</span>
                                            <MoreActionsMenu
                                                label={`Actions for ${dt.title}`}
                                                items={[
                                                    typeof onMarkDone === 'function' && {
                                                        id: 'done',
                                                        label: 'Mark completed',
                                                        icon: Check,
                                                        onSelect: (event) => onMarkDone(dt, event)
                                                    },
                                                    {
                                                        id: 'edit',
                                                        label: 'Edit task',
                                                        icon: Edit3,
                                                        onSelect: () => startEditingTask(dt)
                                                    },
                                                    typeof onDeleteTask === 'function' && {
                                                        id: 'delete',
                                                        label: 'Delete task',
                                                        icon: Trash2,
                                                        tone: 'is-danger',
                                                        onSelect: () => onDeleteTask(dt.id)
                                                    }
                                                ]}
                                            />
                                        </>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            <div className="apple-week-dock">
                <div className="apple-week-switcher" role="group" aria-label="Week window">
                    <button
                        type="button"
                        className={`apple-week-switch-btn ${dockWeekOffset === 0 ? 'active' : ''}`}
                        onClick={() => {
                            setDockWeekOffset(0);
                            setDockDrawerDayIso(null);
                        }}
                    >
                        <span>This Week</span>
                    </button>
                    <button
                        type="button"
                        className={`apple-week-switch-btn ${dockWeekOffset === 1 ? 'active' : ''}`}
                        onClick={() => {
                            setDockWeekOffset(1);
                            setDockDrawerDayIso(null);
                        }}
                    >
                        <span>Next Week</span>
                    </button>
                </div>

                <span className="apple-dock-range">{dockRangeLabel}</span>

                <div className="apple-dock-days-scroll">
                    <div className={`apple-dock-days-track ${dockWeekOffset === 1 ? 'is-next-week' : 'is-this-week'}`}>
                        {dockWeekDays.map((day) => {
                            const isDrawerOpenForDay = dockDrawerDayIso === day.isoKey;
                            const isAppliedDay =
                                dockAppliedFilter &&
                                dockAppliedFilter.weekOffset === dockWeekOffset &&
                                dockAppliedFilter.dayIso === day.isoKey;

                            return (
                                <button
                                    key={day.isoKey}
                                    type="button"
                                    className={`apple-dock-day-item ${day.isToday ? 'is-today' : ''} ${isDrawerOpenForDay ? 'is-drawer-open' : ''} ${isAppliedDay ? 'is-applied' : ''}`}
                                    aria-label={`${day.weekdayShort}, ${day.monthShort} ${day.dayNum}: ${day.taskCount} ${day.taskCount === 1 ? 'task' : 'tasks'}`}
                                    onClick={() =>
                                        setDockDrawerDayIso((prev) => (prev === day.isoKey ? null : day.isoKey))
                                    }
                                >
                                    <span className="apple-dock-weekday">{day.weekdayShort}</span>
                                    <span className="apple-dock-date-row">
                                        <span className="apple-dock-daynum">{day.dayNum}</span>
                                    {day.taskCount > 0 && (
                                        <span className="apple-dock-count" aria-hidden="true">
                                            {day.taskCount > 99 ? '99+' : day.taskCount}
                                        </span>
                                    )}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <button
                    type="button"
                    className={`apple-dock-filter-btn ${appliedWeekNoDay ? 'is-active' : ''}`}
                    onClick={() => onApplyDockFilter(dockWeekOffset, null)}
                >
                    <span>{dockWeekOffset === 1 ? 'Filter Next Week' : 'Filter This Week'}</span>
                </button>
            </div>
        </div>
    );
});

export default WeeklyScheduleDock;