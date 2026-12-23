import React, { useState } from 'react';
import { BookOpen, CalendarClock, Check, Plus, Settings, X } from 'lucide-react';
import { readString, writeString } from '../../../utils/focusStorage';

const DISMISSED_KEY = 'focusdesk_setup_dismissed';

export default function GettingStartedCard({
    show,
    onAddUniversityTask,
    onAddRoutineTask,
    onManageSubjects,
    onOpenSettings,
    onOpenReminders
}) {
    const [dismissed, setDismissed] = useState(() => readString(DISMISSED_KEY) === 'true');

    if (!show || dismissed) return null;

    const dismiss = () => {
        writeString(DISMISSED_KEY, 'true');
        setDismissed(true);
    };

    return (
        <section className="getting-started-card" aria-labelledby="getting-started-title">
            <div className="getting-started-heading">
                <div>
                    <span className="getting-started-eyebrow">A quick setup</span>
                    <h2 id="getting-started-title">Make FocusDesk yours</h2>
                    <p>Start with a deadline, then tailor the workspace to your study routine.</p>
                </div>
                <button type="button" className="getting-started-dismiss" onClick={dismiss} aria-label="Dismiss setup guide">
                    <X size={15} />
                </button>
            </div>
            <div className="getting-started-actions">
                <button type="button" onClick={onAddUniversityTask}>
                    <Plus size={14} />
                    <span>Add a deadline</span>
                </button>
                <button type="button" onClick={onManageSubjects}>
                    <BookOpen size={14} />
                    <span>Customize subjects</span>
                </button>
                <button type="button" onClick={onAddRoutineTask}>
                    <Check size={14} />
                    <span>Add a daily task</span>
                </button>
                <button type="button" onClick={onOpenReminders}>
                    <CalendarClock size={14} />
                    <span>Set prayer times</span>
                </button>
                <button type="button" onClick={onOpenSettings}>
                    <Settings size={14} />
                    <span>Profile &amp; backup</span>
                </button>
            </div>
            <p className="getting-started-note">
                Prayer times are entered manually. Course outlines and timetable entries are built-in examples. The Dashboard layout buttons sit beside University Tasks; Alt+D hides or shows the sticky note and Daily Tasks together.
            </p>
        </section>
    );
}
