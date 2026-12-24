import React, { useState } from 'react';
import {
    Archive,
    ArrowRight,
    Bell,
    BookOpen,
    CalendarDays,
    Clock3,
    Compass,
    Download,
    Keyboard,
    LayoutDashboard,
    ListFilter,
    Repeat2,
    Settings2,
    ShieldCheck,
    StickyNote
} from 'lucide-react';
import './UserGuide.css';

const GUIDE_SECTIONS = [
    {
        title: 'Start here: your study workspace',
        icon: Compass,
        summary: 'FocusDesk brings coursework, routines, deadlines, notes, and study references into one browser-based workspace.',
        points: [
            {
                label: 'Move between pages',
                text: 'Use the top navigation for Dashboard, Timetable, Calendar, Course Outlines, Notes, and Settings. On narrow screens, swipe or scroll the navigation strip sideways to reach the remaining buttons.'
            },
            {
                label: 'Open the Settings menu',
                text: 'The gear menu includes Settings, appearance switches, help and landing-page links, dashboard filter reset, and bulk task actions.'
            },
            {
                label: 'Choose your work',
                text: 'Use university tasks for coursework with due dates; use Daily Tasks for routines and small repeatable actions; use Notes for ideas and reference material.'
            },
            {
                label: 'Get back to this guide',
                text: 'Open Settings from the top bar and choose Open User Guide, or use the guide link in Settings.'
            }
        ]
    },
    {
        title: 'Dashboard: coursework at a glance',
        icon: LayoutDashboard,
        summary: 'The Dashboard is the main place to add, organize, and review university tasks alongside your daily routine.',
        points: [
            {
                label: 'Quick-add a university task',
                text: 'Choose a subject, type a title, set a due date, and choose a task type and priority. Press Enter in the title field to add it. Priority can follow the due date automatically or be set manually.'
            },
            {
                label: 'Pick a view',
                text: 'By Subject groups work by course; Cards gives you a card board; Today / Tomorrow / Next 14 Days groups work by its deadline horizon. The view buttons sit beside University Tasks.'
            },
            {
                label: 'Review or change a task',
                text: 'Open a task’s details to see its title and due date. Use its More actions button to complete, edit, duplicate, or delete it. Dragging a task to the Done Basket also marks it complete.'
            },
            {
                label: 'Use the week dock',
                text: 'At the bottom of the workspace, switch between This Week and Next Week. Choose a day to inspect its tasks, or use Filter This Week to focus the Dashboard on the displayed week.'
            },
            {
                label: 'Keep a quick note nearby',
                text: 'The Dashboard sticky note autosaves on this device. Hide Notes & Daily Tasks or press Alt+D to tuck the whole side panel away and bring it back.'
            }
        ]
    },
    {
        title: 'Daily Tasks: routines and subtasks',
        icon: Repeat2,
        summary: 'Use Daily Tasks for habits, recurring responsibilities, and small actions that support your study day.',
        points: [
            {
                label: 'Add a routine',
                text: 'In the Dashboard side panel, choose a category, enter the task, and press Enter. Existing categories and custom categories are managed in Settings → Task Menus Manager.'
            },
            {
                label: 'Break work into steps',
                text: 'Add subtasks to a daily task, then check off each step as you go. You can edit, complete, reopen, or remove tasks and subtasks from their controls.'
            },
            {
                label: 'Understand completion',
                text: 'Daily-task completion is for the current day and resets with the next day, so routines are ready to do again.'
            },
            {
                label: 'Filter routines',
                text: 'Open All Filters on the Dashboard and select Daily category. That category filter also controls which routine tasks are shown in the side panel.'
            }
        ]
    },
    {
        title: 'Search, filters, and task views',
        icon: ListFilter,
        summary: 'Narrow the task list to what matters now, then clear the filters when you are ready to see everything again.',
        points: [
            {
                label: 'Search',
                text: 'Search task titles and related task text from the Dashboard search field. Press / to focus search when you are not typing in another control.'
            },
            {
                label: 'Filter',
                text: 'All Filters includes subject, task type, priority, daily category, and due-date choices. Options come from your Task Menus Manager settings and stay in sync with creation menus.'
            },
            {
                label: 'Sort',
                text: 'Use Sort to change the order of the filtered coursework, such as by due date or priority.'
            },
            {
                label: 'Clear the current view',
                text: 'Use Clear filters in the filter panel, or choose Reset Search & Filters from the Settings menu. The week dock can also apply a temporary day or week focus.'
            }
        ]
    },
    {
        title: 'Calendar: plan by date',
        icon: CalendarDays,
        summary: 'The Calendar turns university due dates into a month view and a selected-day agenda.',
        points: [
            {
                label: 'Navigate the month',
                text: 'Use Today to return to the current date and the previous/next controls to move between months. Colored dots mark days that contain coursework.'
            },
            {
                label: 'Open a day',
                text: 'Select a date cell to see the scheduled tasks for that day in the right-hand drawer. Expand or collapse the drawer when you want more room for the calendar.'
            },
            {
                label: 'Add and manage work',
                text: 'Use the selected-day quick-add controls to schedule a task directly on that date. Existing tasks in the agenda can be opened and managed there.'
            }
        ]
    },
    {
        title: 'Timetable and Course Outlines',
        icon: Clock3,
        summary: 'Keep a reference to class times and follow the weekly topics in your course outlines.',
        points: [
            {
                label: 'Timetable',
                text: 'Switch between the BSCS 1-Blue and BSCS 1-Green sample sections, then filter the reference timetable by weekday. This page is supplied as sample schedule information.'
            },
            {
                label: 'Open a course outline',
                text: 'Choose Course Outlines from the top navigation menu, then select a listed course. The outline page provides semester controls and a progress count for covered weeks.'
            },
            {
                label: 'Find and track topics',
                text: 'Search the outline by topic or week number. Select a week row to toggle its status between Pending and Done, then use the progress count to see what you have covered.'
            }
        ]
    },
    {
        title: 'Notes: capture and retrieve ideas',
        icon: StickyNote,
        summary: 'Use the Notes page for longer thoughts, study references, lists, and details you want to keep.',
        points: [
            {
                label: 'Create and edit',
                text: 'Choose New note, then edit its title and contents. Notes autosave on this device as you type.'
            },
            {
                label: 'Organize your notebook',
                text: 'Search notes, pin important ones, and choose a color to make them easier to spot. Use the delete control to remove a note.'
            },
            {
                label: 'Quick capture',
                text: 'Press N on the Notes page to create a note, or use the Dashboard sticky note for a short thought you want beside your tasks.'
            }
        ]
    },
    {
        title: 'Completed work and reminders',
        icon: Archive,
        summary: 'Keep finished coursework available for review and see time-sensitive work without leaving your current page.',
        points: [
            {
                label: 'Done Basket',
                text: 'Open Completed Tasks from the top navigation or press Alt+B. Restore a completed task to the Dashboard, or permanently delete it from the archive.'
            },
            {
                label: 'Reminders & Namaz',
                text: 'Open Alerts & Namaz in the top navigation to review overdue, today, and tomorrow coursework; pending daily routines; and the current/next prayer schedule.'
            },
            {
                label: 'Set prayer times',
                text: 'Edit the prayer-time fields directly in the Alerts & Namaz panel. FocusDesk displays the schedule you enter; it does not replace a dedicated alarm or prayer-time service.'
            }
        ]
    },
    {
        title: 'Settings, task menus, and your data',
        icon: Settings2,
        summary: 'Personalize the workspace and keep a portable copy of your local planner data.',
        points: [
            {
                label: 'Task Menus Manager',
                text: 'In Settings, add or remove subjects, university task types, priorities, and daily categories. These choices feed the matching creation menus and Dashboard filters.'
            },
            {
                label: 'Profile and appearance',
                text: 'Set profile details for your greeting, choose a font and theme, and adjust colors or restore the default palette.'
            },
            {
                label: 'Backup and restore',
                text: 'Download a JSON backup before changing devices or clearing browser data. Restoring a backup replaces FocusDesk data in this browser; review the confirmation before proceeding.'
            },
            {
                label: 'Local-first storage',
                text: 'Your tasks, notes, menus, and preferences are stored in this browser, not automatically synced to another device. The app shell can work offline after it has loaded once.'
            }
        ]
    },
    {
        title: 'Keyboard shortcuts and scrolling menus',
        icon: Keyboard,
        summary: 'Keyboard support and clear scroll cues help you move around quickly, including when a menu has more choices than fit on screen.',
        points: [
            {
                label: 'Move through menus',
                text: 'When a menu shows “Scroll for more,” use the mouse wheel, trackpad, or a touch swipe. A visible scrollbar is also available; the cue changes at the end of the list to show that you can scroll back up.'
            },
            {
                label: 'Navigate picker options',
                text: 'Open a picker and use Up/Down to move, Home/End to jump to the first/last option, and Enter to choose. Escape closes a menu or cancels an open task edit.'
            },
            {
                label: 'Navigate the app',
                text: 'Alt+1 Dashboard · Alt+2 Timetable · Alt+3 Calendar · Alt+4 Course Outlines · Alt+0 Landing page.'
            },
            {
                label: 'Work faster',
                text: 'Alt+C focuses university quick-add · Alt+R focuses daily quick-add · N creates a note or focuses Dashboard quick-add · / focuses search · E edits a focused task · Enter saves an edit · Shift+Enter adds a line to university task details.'
            },
            {
                label: 'Dashboard helpers',
                text: 'Alt+D hides/shows Notes & Daily Tasks · Alt+B toggles the Done Basket · Alt+T switches the theme. The full shortcut list is also in Settings.'
            }
        ]
    }
];

const GUIDE_LINKS = [
    { label: 'Dashboard', tab: 'dashboard' },
    { label: 'Timetable', tab: 'timetable' },
    { label: 'Calendar', tab: 'calendar' },
    { label: 'Course Outlines', tab: 'courses' },
    { label: 'Notes', tab: 'notes' },
    { label: 'Settings', tab: 'settings' }
];

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[character]));

export default function UserGuide({ onNavigate }) {
    const [openSection, setOpenSection] = useState(0);

    const downloadGuide = () => {
        const sections = GUIDE_SECTIONS.map(({ title, summary, points }) =>
            `<section><h2>${escapeHtml(title)}</h2><p>${escapeHtml(summary)}</p><dl>${points
                .map(({ label, text }) => `<dt>${escapeHtml(label)}</dt><dd>${escapeHtml(text)}</dd>`)
                .join('')}</dl></section>`
        ).join('');
        const documentHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>FocusDesk User Guide</title>
<style>
:root{color-scheme:light}*{box-sizing:border-box}body{margin:0;padding:40px 20px;background:#f4f6fb;color:#172033;font:15px/1.65 system-ui,-apple-system,"Segoe UI",sans-serif}main{max-width:900px;margin:auto;padding:clamp(20px,5vw,44px);background:#fff;border:1px solid #dfe5ef;border-radius:20px;box-shadow:0 12px 40px #17203312}h1{margin:0;font-size:clamp(2rem,5vw,3rem);line-height:1.1;letter-spacing:-.04em}h2{margin:0 0 6px;font-size:1.25rem;letter-spacing:-.02em}h3{margin:20px 0 4px;font-size:1rem}header>p,section>p{color:#59677e}section{padding:22px 0;border-top:1px solid #e8ecf3}dt{margin-top:14px;font-weight:750}dd{margin:2px 0 0;color:#46536a}footer{margin-top:24px;padding-top:16px;border-top:1px solid #e8ecf3;color:#59677e;font-size:.9rem}@media print{body{padding:0;background:#fff}main{max-width:none;border:0;box-shadow:none;padding:0}}
</style>
</head>
<body><main><header><p>FOCUSDESK · COMPLETE USER GUIDE</p><h1>Your study day, made easier to manage.</h1><p>A practical handbook for planning coursework, daily routines, deadlines, notes, and study progress in FocusDesk.</p></header>${sections}<footer>FocusDesk stores your workspace in this browser. Download a backup in Settings to keep a portable copy.</footer></main></body>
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
                        <p className="user-guide-eyebrow">FOCUSDESK · COMPLETE USER GUIDE</p>
                        <h1>Your study day, made easier to manage.</h1>
                        <p>Learn what each part of FocusDesk does, how the pieces work together, and where to find the controls you need.</p>
                    </div>
                </div>
                <button type="button" className="user-guide-download" onClick={downloadGuide}>
                    <Download size={15} />
                    <span>Download full guide</span>
                </button>
            </header>

            <section className="user-guide-overview" aria-label="What FocusDesk helps you do">
                <article>
                    <LayoutDashboard size={17} />
                    <div><strong>Plan</strong><span>Coursework, dates, and weekly focus</span></div>
                </article>
                <article>
                    <Repeat2 size={17} />
                    <div><strong>Build routines</strong><span>Daily tasks, categories, and steps</span></div>
                </article>
                <article>
                    <ShieldCheck size={17} />
                    <div><strong>Make it yours</strong><span>Custom menus and local backups</span></div>
                </article>
            </section>

            <div className="user-guide-layout">
                <nav className="user-guide-nav" aria-label="Quick guide links">
                    <span className="user-guide-nav-label">JUMP TO A PAGE</span>
                    {GUIDE_LINKS.map(({ label, tab }) => (
                        <button key={tab} type="button" onClick={() => onNavigate(tab)}>
                            {label} <ArrowRight size={13} />
                        </button>
                    ))}
                    <div className="user-guide-scroll-tip">
                        <span className="user-guide-scroll-icon"><ListFilter size={14} /></span>
                        <p><strong>Long menus scroll.</strong> Look for the “Scroll for more” cue, then use your wheel, trackpad, or swipe.</p>
                    </div>
                    <p className="user-guide-local-note">
                        <StickyNote size={13} />
                        Data stays in this browser. Use Settings to download a backup.
                    </p>
                </nav>

                <div className="user-guide-sections">
                    {GUIDE_SECTIONS.map((section, index) => {
                        const Icon = section.icon;
                        const isOpen = openSection === index;
                        const sectionId = `user-guide-section-${index}`;
                        return (
                            <section key={section.title} className={`user-guide-section ${isOpen ? 'is-open' : ''}`}>
                                <button
                                    type="button"
                                    className="user-guide-section-toggle"
                                    aria-expanded={isOpen}
                                    aria-controls={sectionId}
                                    onClick={() => setOpenSection(isOpen ? -1 : index)}
                                >
                                    <span className="user-guide-section-icon"><Icon size={16} /></span>
                                    <span className="user-guide-section-title">{section.title}</span>
                                    <span className="user-guide-section-indicator" aria-hidden="true">{isOpen ? '−' : '+'}</span>
                                </button>
                                <div
                                    id={sectionId}
                                    className="user-guide-section-content"
                                    hidden={!isOpen}
                                >
                                    <p className="user-guide-summary">{section.summary}</p>
                                    <ul className="user-guide-points">
                                        {section.points.map(({ label, text }) => (
                                            <li key={label}>
                                                <strong>{label}</strong>
                                                <span>{text}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </section>
                        );
                    })}
                    <div className="user-guide-footer-note">
                        <Bell size={14} />
                        <span>Tip: the full keyboard shortcut list is always available in Settings.</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
