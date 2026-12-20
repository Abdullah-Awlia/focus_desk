import React, { useMemo } from 'react';
import { X, Check } from 'lucide-react';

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
    subjectColorMap,
    shortSubjectLabel
}) {
    const appliedWeekNoDay = useMemo(
        () =>
            Boolean(
                dockAppliedFilter &&
                dockAppliedFilter.weekOffset === dockWeekOffset &&
                !dockAppliedFilter.dayIso
            ),
        [dockAppliedFilter, dockWeekOffset]
    );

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
                                <div key={dt.id} className="week-dock-drawer-item">
                                    <span
                                        className="cal-task-dot"
                                        style={{ backgroundColor: subjectColorMap?.get(dt.subject) }}
                                    />
                                    <span className="week-dock-drawer-subj">{shortSubjectLabel(dt.subject)}</span>
                                    <span className="week-dock-drawer-item-title">{dt.title}</span>
                                    {typeof onMarkDone === 'function' && (
                                        <button
                                            type="button"
                                            className="week-dock-drawer-done-btn"
                                            onClick={(e) => onMarkDone(dt, e)}
                                            aria-label={`Mark ${dt.title} completed`}
                                        >
                                            <Check size={12} />
                                        </button>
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
                                    onClick={() =>
                                        setDockDrawerDayIso((prev) => (prev === day.isoKey ? null : day.isoKey))
                                    }
                                >
                                    <span className="apple-dock-weekday">{day.weekdayShort}</span>
                                    <span className="apple-dock-daynum">{day.dayNum}</span>
                                    {day.taskCount > 0 && (
                                        <span className="apple-dock-count">{day.taskCount}</span>
                                    )}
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