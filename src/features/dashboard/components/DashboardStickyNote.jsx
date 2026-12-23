import React, { useEffect, useState } from 'react';
import { ArrowRight, PanelRightClose, StickyNote } from 'lucide-react';
import { readString, writeString, STORAGE_KEYS } from '../../../utils/focusStorage';
import './DashboardStickyNote.css';

export default function DashboardStickyNote({
    onOpenNotes,
    onHideRoutine,
    hideRoutineButtonRef,
    isRoutineExpanded
}) {
    const [content, setContent] = useState(() =>
        readString(STORAGE_KEYS.DASHBOARD_STICKY_NOTE)
    );

    useEffect(() => {
        writeString(STORAGE_KEYS.DASHBOARD_STICKY_NOTE, content);
    }, [content]);

    return (
        <section className="dashboard-sticky-note sticky-note-editor" aria-label="Dashboard sticky note">
            <div className="sticky-note-toolbar">
                <span className="note-edit-label">
                    <StickyNote size={13} />
                    Quick note
                </span>
                <div className="dashboard-note-actions">
                    <button
                        ref={hideRoutineButtonRef}
                        type="button"
                        className="dashboard-note-open-btn"
                        onClick={onOpenNotes}
                        aria-label="Open Notes"
                        title="Open Notes"
                    >
                        <span>All notes</span>
                        <ArrowRight size={13} />
                    </button>
                    <button
                        type="button"
                        className="routine-toggle-btn dashboard-workspace-toggle-btn"
                        onClick={onHideRoutine}
                        aria-expanded={isRoutineExpanded}
                        aria-keyshortcuts="Alt+D"
                        aria-controls="dashboard-notes-and-daily-tasks"
                        title="Hide Notes and Daily Tasks (Alt+D)"
                    >
                        <PanelRightClose size={12} />
                        <span>Hide Notes &amp; Daily Tasks</span>
                    </button>
                </div>
            </div>
            <textarea
                className="sticky-note-content-input dashboard-sticky-note-input"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="Jot down a thought, reminder, or idea…"
                aria-label="Dashboard sticky note"
                spellCheck
            />
            <footer className="sticky-note-footer">
                <span>Autosaved on this device</span>
                <span>{content.length} characters</span>
            </footer>
        </section>
    );
}
