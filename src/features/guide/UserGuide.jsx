import React, { useState } from 'react';
import { ArrowRight, BookOpen, CalendarDays, Download, Keyboard, Settings2, StickyNote } from 'lucide-react';
import './UserGuide.css';

const GUIDE_SECTIONS = [
    {
        title: 'Plan from the Dashboard',
        icon: CalendarDays,
        points: [
            'Add coursework with a title, subject, task type, due date, and automatic or manual priority.',
            'Choose By Subject, Cards, or Horizon with the view buttons beside University Tasks on the Dashboard; Settings Menu no longer controls this layout.',
            'The Dashboard side panel keeps the sticky note and Daily Tasks together. Use Hide Notes & Daily Tasks or press Alt+D to hide or show both.',
            'The week dock opens a day’s tasks and can filter the board to a day or week.'
        ]
    },
    {
        title: 'Edit tasks in place',
        icon: BookOpen,
        points: [
            'Focus a university or daily task and press E to edit without leaving the current view.',
            'Use the same custom pickers to update task details; Enter saves and Escape cancels.',
            'Open a task’s More actions menu for completion, editing, duplication, or deletion.'
        ]
    },
    {
        title: 'Work across your planner',
        icon: CalendarDays,
        points: [
            'Calendar gives you a date-based agenda and lets you add coursework to a selected day.',
            'Daily Tasks are for routines and small repeatable actions; subtasks help break them down.',
            'Completed Tasks keeps finished coursework available to restore or review.'
        ]
    },
    {
        title: 'Capture and find notes',
        icon: StickyNote,
        points: [
            'Open Notes from the top navigation to create, search, edit, pin, and color-code notes.',
            'Notes autosave on this device and are included in FocusDesk backups.',
            'Press N to create a note or / to focus note search.',
            'The Dashboard sticky note is a quick scratchpad that autosaves separately.'
        ]
    },
    {
        title: 'Personalize and protect your data',
        icon: Settings2,
        points: [
            'Settings lets you adjust your profile, theme, color palette, and font.',
            'FocusDesk stores planner data in this browser and works offline after the app has loaded.',
            'Download a backup in Settings before clearing browser data or changing devices.'
        ]
    },
    {
        title: 'Keyboard basics',
        icon: Keyboard,
        points: [
            'Press E on a focused task card to edit it.',
            'Press Enter to save an edit, or Escape to cancel.',
            'Outside a text field on the Dashboard, press Alt+D to hide or show the sticky note and Daily Tasks together.',
            'On Notes, press N to create a note and / to focus note search.',
            'Start typing from the Dashboard or Calendar workspace to focus that page’s task input.',
            'Use Tab and the arrow keys to navigate controls and custom menus.'
        ]
    }
];

export default function UserGuide({ onNavigate }) {
    const [openSection, setOpenSection] = useState(0);

    const downloadGuide = () => {
        const sections = GUIDE_SECTIONS.map(({ title, points }) =>
            `<section><h2>${title}</h2><ul>${points.map((point) => `<li>${point}</li>`).join('')}</ul></section>`
        ).join('');
        const documentHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>FocusDesk User Guide</title>
<style>
body{margin:0;padding:40px 20px;background:#f4f6fb;color:#172033;font:16px/1.65 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:760px;margin:auto;padding:32px;background:#fff;border:1px solid #dfe5ef;border-radius:20px;box-shadow:0 12px 40px #17203312}
h1{margin-top:0;font-size:2rem;letter-spacing:-.04em}h2{margin-bottom:8px;font-size:1.15rem}
section{padding:10px 0 16px;border-top:1px solid #e8ecf3}li{margin:6px 0;color:#46536a}
</style>
</head>
<body><main><h1>FocusDesk User Guide</h1><p>A practical guide to planning, editing, and personalizing your local-first planner.</p>${sections}</main></body>
</html>`;
        const url = URL.createObjectURL(new Blob([documentHtml], { type: 'text/html;charset=utf-8' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'focusdesk-user-guide.html';
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    return (
        <div className="user-guide-page">
            <header className="user-guide-header">
                <div className="user-guide-heading">
                    <span className="user-guide-icon"><BookOpen size={20} /></span>
                    <div>
                        <p className="user-guide-eyebrow">FOCUSDESK HELP</p>
                        <h1>Make your next step clear.</h1>
                        <p>A quick, practical guide to the planner and its most useful workflows.</p>
                    </div>
                </div>
                <button type="button" className="user-guide-download" onClick={downloadGuide}>
                    <Download size={15} />
                    <span>Download guide</span>
                </button>
            </header>

            <div className="user-guide-layout">
                <nav className="user-guide-nav" aria-label="Quick guide links">
                    <span className="user-guide-nav-label">GO TO</span>
                    <button type="button" onClick={() => onNavigate('dashboard')}>
                        Dashboard <ArrowRight size={13} />
                    </button>
                    <button type="button" onClick={() => onNavigate('calendar')}>
                        Calendar <ArrowRight size={13} />
                    </button>
                    <button type="button" onClick={() => onNavigate('notes')}>
                        Notes <ArrowRight size={13} />
                    </button>
                    <button type="button" onClick={() => onNavigate('settings')}>
                        Settings <ArrowRight size={13} />
                    </button>
                    <p>Your data stays in this browser. Download a backup from Settings to keep a portable copy.</p>
                </nav>

                <div className="user-guide-sections">
                    {GUIDE_SECTIONS.map((section, index) => {
                        const Icon = section.icon;
                        const isOpen = openSection === index;
                        return (
                            <section key={section.title} className={`user-guide-section ${isOpen ? 'is-open' : ''}`}>
                                <button
                                    type="button"
                                    className="user-guide-section-toggle"
                                    aria-expanded={isOpen}
                                    onClick={() => setOpenSection(isOpen ? -1 : index)}
                                >
                                    <span className="user-guide-section-icon"><Icon size={16} /></span>
                                    <span>{section.title}</span>
                                    <span className="user-guide-section-indicator">{isOpen ? '−' : '+'}</span>
                                </button>
                                {isOpen && (
                                    <ul className="user-guide-points">
                                        {section.points.map((point) => <li key={point}>{point}</li>)}
                                    </ul>
                                )}
                            </section>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
