import React from 'react';
import { Bell, CheckSquare, GraduationCap, Moon, X } from 'lucide-react';

export default function RemindersPanel({
    onClose,
    currentNamaz,
    namazStatusNote,
    namazTimes,
    onChangeNamazTime,
    subjectGroups,
    dailyCategories
}) {
    return (
        <aside
            className="alerts-namaz-panel alerts-horizontal-panel alerts-tall-panel animate-soft-reveal"
            aria-label="Reminders and Namaz"
            role="dialog"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="notif-center-header">
                <div className="notif-center-title-wrap">
                    <Bell size={15} />
                    <div>
                        <h3 className="notif-center-title">Daily Reminders &amp; Namaz</h3>
                    </div>
                </div>

                <div className="notif-center-actions">
                    <button
                        type="button"
                        className="notif-close-btn"
                        onClick={onClose}
                        aria-label="Close notifications"
                    >
                        <X size={14} />
                    </button>
                </div>
            </div>

            <div className="alerts-horizontal-grid">
                <section className="alerts-col-card" aria-label="Namaz Section">
                    <div className="notif-section-heading">
                        <Moon size={13} />
                        <span>Namaz</span>
                    </div>

                    <div className="notif-current-namaz-card">
                        <div className="notif-current-namaz-top">
                            <Moon size={13} />
                            <span>Current Namaz to Pray</span>
                        </div>
                        <div className="notif-current-namaz-main">
                            <span className="notif-current-namaz-name">{currentNamaz.name}</span>
                            <span className="notif-current-namaz-time">{currentNamaz.timeLabel}</span>
                        </div>
                        <div className="notif-current-namaz-next">
                            Next: {currentNamaz.nextName} ({currentNamaz.nextTimeLabel})
                        </div>
                        {namazStatusNote && (
                            <p className="alerts-plain-sentence">{namazStatusNote}</p>
                        )}
                    </div>

                    <div className="namaz-times-grid">
                        {Object.entries(namazTimes).map(([prayerName, timeVal]) => (
                            <label key={prayerName} className="namaz-time-field">
                                <span>{prayerName}</span>
                                <input
                                    type="time"
                                    value={timeVal}
                                    onChange={(e) => onChangeNamazTime(prayerName, e.target.value)}
                                />
                            </label>
                        ))}
                    </div>
                </section>

                <section className="alerts-col-card" aria-label="University Tasks Section">
                    <div className="notif-section-heading">
                        <GraduationCap size={13} />
                        <span>University Tasks</span>
                    </div>

                    {subjectGroups.length === 0 ? (
                        <p className="alerts-plain-muted">
                            No university tasks overdue, due today, or due tomorrow.
                        </p>
                    ) : (
                        <div className="panel-uni-subject-list">
                            {subjectGroups.map((group) => (
                                <div
                                    key={group.subject}
                                    className="panel-uni-subject-card"
                                    style={{ borderLeftColor: group.color }}
                                >
                                    <div className="panel-uni-subject-header">
                                        <span className="panel-uni-subject-label">
                                            <span
                                                className="panel-uni-subject-dot"
                                                style={{ backgroundColor: group.color }}
                                            />
                                            {group.subject}
                                        </span>
                                        <span className="panel-uni-subject-total">
                                            {group.totalCount} {group.totalCount === 1 ? 'task' : 'tasks'}
                                        </span>
                                    </div>

                                    <div className="panel-uni-text-list">
                                        {group.summaryLines.map((line) => (
                                            <p key={line.key} className="panel-uni-text-line">
                                                {line.text}
                                            </p>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section className="alerts-col-card" aria-label="Daily Tasks Section">
                    <div className="notif-section-heading">
                        <CheckSquare size={13} />
                        <span>Daily Tasks</span>
                    </div>

                    {dailyCategories.length === 0 ? (
                        <p className="alerts-plain-muted">
                            No pending daily routine tasks for today.
                        </p>
                    ) : (
                        <div className="daily-cat-list">
                            {dailyCategories.map((item) => (
                                <div key={item.category} className="daily-cat-row">
                                    <span className="daily-cat-name">{item.category}</span>
                                    <span className="daily-cat-count">
                                        {item.count} {item.count === 1 ? 'task' : 'tasks'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </aside>
    );
}
