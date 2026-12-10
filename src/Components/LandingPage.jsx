import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
    Sparkles,
    ArrowRight,
    Sun,
    Moon,
    LayoutDashboard,
    BookOpen,
    Calendar,
    Clock,
    CheckSquare,
    CheckCircle2,
    Circle,
    Cpu,
    Code,
    Atom,
    BookText,
    RotateCcw,
    MapPin,
    Layers,
    Flame,
    Filter,
    ChevronDown,
    GraduationCap,
    Plus
} from 'lucide-react';
import './LandingPage.css';

gsap.registerPlugin(ScrollTrigger);

const getPreviewPriorityClass = (priority) => {
    const clean = String(priority || 'medium').toLowerCase();
    if (clean === 'now' || clean === 'high' || clean === 'medium' || clean === 'low') {
        return `lp-priority-${clean}`;
    }
    return 'lp-priority-custom';
};

/* =========================================================
   HARDCODED FEATURE COMPONENT 1: INTERACTIVE TASKS HUB
========================================================= */
function TasksHubPreview() {
    const [selectedSubject, setSelectedSubject] = useState('All');

    const sampleTasks = [
        {
            id: 1,
            subject: 'App. of Info. & Comm. Tech.',
            shortSub: 'AICT',
            nature: 'Revise',
            badgeClass: 'lp-badge-revise',
            accentClass: 'lp-accent-revise',
            priority: 'high',
            priorityLabel: 'High',
            title: 'Master complete AICT weekly outline and architecture fundamentals for midterm prep.',
            date: 'Dec 6, 2026'
        },
        {
            id: 2,
            subject: 'Prog Fundamentals',
            shortSub: 'PF',
            nature: 'Project',
            badgeClass: 'lp-badge-project',
            accentClass: 'lp-accent-project',
            priority: 'now',
            priorityLabel: 'Now',
            title: 'Digital Vending Machine C++ implementation, technical documentation & presentation.',
            date: 'Dec 8, 2026'
        },
        {
            id: 3,
            subject: 'Applied Physics',
            shortSub: 'Physics',
            nature: 'Quiz',
            badgeClass: 'lp-badge-quiz',
            accentClass: 'lp-accent-quiz',
            priority: 'medium',
            priorityLabel: 'Medium',
            title: 'BJT (Bipolar Junction Transistor) working, load-line analysis, and Q-point numericals.',
            date: 'Dec 10, 2026'
        },
        {
            id: 4,
            subject: 'App. of Info. & Comm. Tech.',
            shortSub: 'AICT',
            nature: 'Exam',
            badgeClass: 'lp-badge-exam',
            accentClass: 'lp-accent-exam',
            priority: 'low',
            priorityLabel: 'Low',
            title: '1st Semester Final Examinations begin January 4th — structured revision block.',
            date: 'Jan 4, 2027'
        }
    ];

    const filtered = selectedSubject === 'All'
        ? sampleTasks
        : sampleTasks.filter(t => t.shortSub === selectedSubject);

    return (
        <div className="feature-visual-box lp-dashboard-preview">
            <div className="lp-preview-card-header">
                <span className="lp-preview-card-title">
                    <GraduationCap size={14} />
                    <span>University Tasks &amp; Events</span>
                </span>
                <span className="lp-preview-card-count">
                    {filtered.length} of {sampleTasks.length} items shown
                </span>
            </div>

            <div className="lp-preview-quick-bar">
                <span className="lp-preview-quick-chip">
                    <GraduationCap size={11} />
                    <span>{selectedSubject === 'All' ? 'ICT' : selectedSubject}</span>
                    <ChevronDown size={10} />
                </span>
                <span className="lp-preview-quick-placeholder">
                    Quick add university task &amp; press Enter...
                </span>
                <span className="lp-preview-quick-chip lp-priority-medium">
                    <span>Medium</span>
                    <ChevronDown size={10} />
                </span>
            </div>

            <div className="lp-preview-filter-row">
                {['All', 'AICT', 'PF', 'Physics'].map(sub => (
                    <button
                        key={sub}
                        type="button"
                        className={`lp-preview-filter-btn ${selectedSubject === sub ? 'active' : ''}`}
                        onClick={() => setSelectedSubject(sub)}
                    >
                        <Filter size={11} />
                        <span>{sub === 'All' ? 'All Subjects' : sub}</span>
                    </button>
                ))}
            </div>

            <div className="mock-task-grid">
                {filtered.map(task => (
                    <div key={task.id} className={`mock-task-card lp-stoic-card ${task.accentClass}`}>
                        <div className="lp-stoic-top">
                            <span className="lp-stoic-subject">{task.subject}</span>
                            <span className={`lp-stoic-badge ${task.badgeClass}`}>
                                {task.nature}
                            </span>
                        </div>

                        <div className="lp-stoic-details">
                            <p className="lp-stoic-title">{task.title}</p>
                            <div className="lp-stoic-footer">
                                <span className="lp-stoic-date">
                                    Created Date: {task.date}
                                </span>
                                <span className={`lp-priority-tag ${getPreviewPriorityClass(task.priority)}`}>
                                    {task.priorityLabel}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* =========================================================
   HARDCODED FEATURE COMPONENT 2: COURSE OUTLINES TRACKER
========================================================= */
function CourseOutlinesPreview() {
    const [weeks, setWeeks] = useState([
        { id: 1, label: 'Week 01', topic: 'Introduction, Programming Languages, Generations & Compilers', done: true },
        { id: 2, label: 'Week 02', topic: 'Introduction to C/C++, Character Set, Data Types & Sizes', done: true },
        { id: 3, label: 'Week 03', topic: 'Preprocessor Directives, Function Body, Compiling & Executing', done: true },
        { id: 4, label: 'Week 04', topic: 'Variables, Escape Sequences, Relational Operators & Type Casting', done: false },
        { id: 5, label: 'Week 05', topic: 'Loops: for loop, nested for loop, while & do-while constructs', done: false }
    ]);

    const toggleWeek = (id) => {
        setWeeks(prev => prev.map(w => (w.id === id ? { ...w, done: !w.done } : w)));
    };

    const doneCount = weeks.filter(w => w.done).length;

    return (
        <div className="feature-visual-box lp-outline-preview">
            <div className="lp-outline-header">
                <div>
                    <div className="lp-outline-title">
                        Programming Fundamentals
                    </div>
                    <div className="lp-outline-meta">
                        # CSPF-126 • Ms. Sadia Zahra
                    </div>
                </div>
                <span className="lp-outline-pill">
                    {doneCount} / {weeks.length} Weeks Covered
                </span>
            </div>

            <div className="lp-outline-list">
                {weeks.map(w => (
                    <div key={w.id} className="mock-week-row" onClick={() => toggleWeek(w.id)}>
                        <div className="lp-week-left">
                            <span className="mock-week-badge">{w.label}</span>
                            <span className={`lp-week-topic ${w.done ? 'is-done' : ''}`}>
                                {w.topic}
                            </span>
                        </div>
                        <span className={`mock-status-pill ${w.done ? 'done' : ''}`}>
                            {w.done ? <CheckCircle2 size={12} /> : <Circle size={12} />}
                            <span>{w.done ? 'Done' : 'Pending'}</span>
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* =========================================================
   HARDCODED FEATURE COMPONENT 3: ACADEMIC CALENDAR HUB
========================================================= */
function AcademicCalendarPreview() {
    const [selectedDay, setSelectedDay] = useState(6);

    const dayDetails = {
        5: [{ title: 'Applied Physics BJT Quiz', priority: 'high', priorityLabel: 'High', subject: 'Applied Physics' }],
        6: [
            { title: 'AICT Full Outline Revision', priority: 'now', priorityLabel: 'Now', subject: 'ICT' },
            { title: 'Digital Vending Machine C++', priority: 'medium', priorityLabel: 'Medium', subject: 'Prog Fund.' },
            { title: 'PF Presentation Deck', priority: 'low', priorityLabel: 'Low', subject: 'Prog Fund.' }
        ],
        24: [{ title: '1st Semester Final Exams Prep', priority: 'now', priorityLabel: 'Now', subject: 'ICT' }]
    };

    const days = Array.from({ length: 28 }, (_, i) => i + 1);
    const activeDayItems = dayDetails[selectedDay] || [];

    return (
        <div className="feature-visual-box lp-calendar-preview">
            <div className="lp-cal-top-bar">
                <span className="lp-cal-month">
                    December 2026 — Tasks &amp; Schedule
                </span>
                <span className="lp-cal-hint">
                    Click highlighted dates
                </span>
            </div>

            <div className="lp-cal-split">
                <div className="lp-cal-left-col">
                    <div className="mock-cal-grid">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                            <div key={d} className="mock-cal-day-head">{d}</div>
                        ))}
                        {days.map(day => {
                            const events = dayDetails[day] || [];
                            return (
                                <div
                                    key={day}
                                    className={`mock-cal-cell ${selectedDay === day ? 'selected' : ''}`}
                                    onClick={() => setSelectedDay(day)}
                                >
                                    <span>{day}</span>
                                    {events.length > 0 && (
                                        <div className="mock-dots-row">
                                            {events.map((_, idx) => (
                                                <span key={idx} className="mock-dot" />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="lp-cal-right-col">
                    <div className="lp-cal-scheduled-label">
                        Scheduled on Dec {selectedDay}, 2026
                    </div>

                    {activeDayItems.length === 0 ? (
                        <div className="lp-cal-empty">
                            No tasks scheduled for this date.
                        </div>
                    ) : (
                        <div className="lp-cal-items">
                            {activeDayItems.map((item, idx) => (
                                <div key={idx} className="lp-cal-item">
                                    <div className="lp-cal-item-meta">
                                        <span className="lp-cal-item-sub">{item.subject}</span>
                                        <span className={`lp-priority-tag ${getPreviewPriorityClass(item.priority)}`}>
                                            {item.priorityLabel}
                                        </span>
                                    </div>
                                    <div className="lp-cal-item-title">{item.title}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

/* =========================================================
   HARDCODED FEATURE COMPONENT 4: ROUTINE & TIMETABLE SYNC
========================================================= */
function RoutineAndTimetablePreview() {
    const [habits, setHabits] = useState([
        { id: 1, tag: 'Development', text: 'Build FocusDesk interactive landing page', done: true },
        { id: 2, tag: 'Study', text: 'Prepare 1st Semester Finals revision notes', done: false },
        { id: 3, tag: 'Namaz', text: 'Pray 5 times on schedule with live countdown', done: true },
        { id: 4, tag: 'Leadership', text: 'Prepare speech & critical thinking notes', done: false }
    ]);

    const toggleHabit = (id) => {
        setHabits(prev => prev.map(h => (h.id === id ? { ...h, done: !h.done } : h)));
    };

    return (
        <div className="feature-visual-box lp-routine-preview">
            <div className="lp-routine-header">
                <span className="lp-routine-title">
                    Daily Routine &amp; Tasks
                </span>
                <span className="lp-routine-meta">
                    BSCS 1-Blue • Room 27
                </span>
            </div>

            <div className="lp-routine-list">
                {habits.map(item => (
                    <div
                        key={item.id}
                        className="mock-week-row"
                        onClick={() => toggleHabit(item.id)}
                    >
                        <div className="lp-week-left">
                            {item.done
                                ? <CheckCircle2 size={15} className="lp-routine-icon-done" />
                                : <Circle size={15} className="lp-routine-icon-pending" />
                            }
                            <span className="mock-week-badge">{item.tag}</span>
                            <span className={`lp-week-topic ${item.done ? 'is-done' : ''}`}>
                                {item.text}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="lp-timetable-strip">
                <div className="lp-timetable-left">
                    <Clock size={14} className="lp-timetable-icon" />
                    <span className="lp-timetable-time">
                        09:50 AM – 11:05 AM
                    </span>
                    <span className="lp-timetable-course">
                        Prog Fundamentals (Lab)
                    </span>
                </div>
                <span className="lp-timetable-room">
                    Lab 01 • Ms Sadia Zahra
                </span>
            </div>
        </div>
    );
}

/* =========================================================
   MAIN LANDING PAGE COMPONENT
========================================================= */
export default function LandingPage({ onLaunchApp, darkMode, setDarkMode }) {
    const containerRef = useRef(null);

    useEffect(() => {
        const scrollerEl = containerRef.current;
        if (!scrollerEl) return;

        const ctx = gsap.context(() => {
            gsap.to('.aurora-smoke-1', {
                x: 90,
                y: 70,
                scale: 1.15,
                duration: 10,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut'
            });
            gsap.to('.aurora-smoke-2', {
                x: -110,
                y: -80,
                scale: 1.2,
                duration: 13,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut'
            });
            gsap.to('.aurora-smoke-3', {
                x: 75,
                y: -60,
                scale: 0.92,
                duration: 9,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut'
            });

            gsap.from('.hero-anim-item', {
                y: 28,
                opacity: 0,
                duration: 0.75,
                stagger: 0.1,
                ease: 'power3.out'
            });

            gsap.utils.toArray('.feature-showcase-row').forEach((row) => {
                gsap.from(row, {
                    y: 44,
                    opacity: 0,
                    duration: 0.8,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: row,
                        scroller: scrollerEl,
                        start: 'top 84%',
                        toggleActions: 'play none none reverse'
                    }
                });
            });

            gsap.from('.landing-cta-card', {
                y: 36,
                opacity: 0,
                scale: 0.98,
                duration: 0.75,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '.landing-cta-card',
                    scroller: scrollerEl,
                    start: 'top 88%',
                    toggleActions: 'play none none reverse'
                }
            });
        }, containerRef);

        return () => ctx.revert();
    }, []);

    const scrollToSection = (id) => {
        const el = document.getElementById(id);
        if (el && containerRef.current) {
            containerRef.current.scrollTo({
                top: el.offsetTop - 72,
                behavior: 'smooth'
            });
        }
    };

    return (
        <div className="landing-container" ref={containerRef}>
            <div className="landing-aurora-stage">
                <div className="landing-grid-overlay" />
                <div className="aurora-smoke aurora-smoke-1" />
                <div className="aurora-smoke aurora-smoke-2" />
                <div className="aurora-smoke aurora-smoke-3" />
            </div>

            <header className="landing-navbar">
                <div className="landing-navbar-inner">
                    <div
                        className="landing-brand"
                        onClick={() => containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
                    >
                        <span className="landing-brand-badge">FD</span>
                        <span className="landing-brand-name">FocusDesk</span>
                    </div>

                    <nav className="landing-nav-links" aria-label="Landing Sections">
                        <button type="button" className="landing-nav-link" onClick={() => scrollToSection('feat-tasks')}>
                            Tasks Hub
                        </button>
                        <button type="button" className="landing-nav-link" onClick={() => scrollToSection('feat-outlines')}>
                            Course Outlines
                        </button>
                        <button type="button" className="landing-nav-link" onClick={() => scrollToSection('feat-calendar')}>
                            Calendar
                        </button>
                        <button type="button" className="landing-nav-link" onClick={() => scrollToSection('feat-routines')}>
                            Routines &amp; Timetable
                        </button>
                    </nav>

                    <div className="landing-nav-actions">
                        <button
                            type="button"
                            className="fd-btn-secondary"
                            onClick={() => setDarkMode(!darkMode)}
                            aria-label="Toggle Theme"
                        >
                            {darkMode ? <Sun size={14} /> : <Moon size={14} />}
                            <span>{darkMode ? 'Light' : 'Dark'}</span>
                        </button>
                        <button
                            type="button"
                            className="fd-btn-primary"
                            onClick={onLaunchApp}
                        >
                            <span>Open App</span>
                            <ArrowRight size={14} />
                        </button>
                    </div>
                </div>
            </header>

            <section className="landing-hero">
                <div className="eyebrow-pill hero-anim-item">
                    <Sparkles size={13} />
                    <span>Academic Command Center • By Muhammad Abdullah s/o Awlia Khan</span>
                </div>

                <h1 className="landing-hero-title hero-anim-item">
                    Every Lecture, Deadline, and Daily Habit in One Harmonious Desk.
                </h1>

                <p className="landing-hero-subtitle hero-anim-item">
                    FocusDesk unifies structured university task cards, custom subjects and priorities,
                    interactive semester outlines, multi-month academic calendars, and daily routine tracking
                    into a zero-clutter workspace.
                </p>

                <div className="landing-hero-cta-group hero-anim-item">
                    <button type="button" className="fd-btn-primary" onClick={onLaunchApp}>
                        <LayoutDashboard size={16} />
                        <span>Launch FocusDesk Workspace</span>
                        <ArrowRight size={16} />
                    </button>
                    <button
                        type="button"
                        className="fd-btn-secondary"
                        onClick={() => scrollToSection('features-showcase')}
                    >
                        <Layers size={16} />
                        <span>Explore Interactive Features</span>
                    </button>
                </div>

                <div className="hero-architecture-shell lp-hero-shell-lg hero-anim-item">
                    <div className="hero-shell-topbar">
                        <div className="shell-window-dots">
                            <span className="shell-dot" />
                            <span className="shell-dot" />
                            <span className="shell-dot" />
                        </div>
                        <div className="lp-shell-status">
                            <span className="lp-shell-status-dot" />
                            <span>Live Prayer Sync • Fajr 05:12 → Next Dhuhr 12:08</span>
                        </div>
                        <span className="lp-shell-sem">
                            BSCS Semester 1
                        </span>
                    </div>

                    <div className="hero-shell-body lp-shell-body-lg">
                        <div className="shell-sidebar-mock">
                            <span className="lp-shell-sidebar-label">
                                COURSE OUTLINES (6)
                            </span>
                            {[
                                { icon: Cpu, name: 'App. of Info. & Comm. Tech.' },
                                { icon: Code, name: 'Prog Fundamentals' },
                                { icon: Atom, name: 'Applied Physics' },
                                { icon: BookText, name: 'Functional English' }
                            ].map((c, idx) => {
                                const Icon = c.icon;
                                return (
                                    <div
                                        key={idx}
                                        className={`lp-shell-nav-item ${idx === 1 ? 'is-active' : ''}`}
                                    >
                                        <Icon size={13} />
                                        <span className="lp-shell-nav-text">
                                            {c.name}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="shell-center-mock">
                            <div className="lp-shell-center-header">
                                <span className="lp-shell-greeting">
                                    Good morning, Muhammad Abdullah s/o Awlia Khan
                                </span>
                                <span className="lp-shell-date">
                                    Sunday, Dec 6
                                </span>
                            </div>

                            <div className="lp-shell-quick-row">
                                <span className="lp-preview-quick-chip">
                                    <GraduationCap size={11} />
                                    <span>ICT</span>
                                    <ChevronDown size={10} />
                                </span>
                                <span className="lp-preview-quick-placeholder">
                                    Quick add university task &amp; press Enter...
                                </span>
                                <span className="lp-preview-quick-chip lp-priority-medium">
                                    <span>Medium</span>
                                    <ChevronDown size={10} />
                                </span>
                                <span className="lp-shell-quick-add">
                                    <Plus size={12} />
                                    <span>Add</span>
                                </span>
                            </div>

                            <div className="mock-task-grid">
                                <div className="mock-task-card lp-stoic-card lp-accent-project">
                                    <div className="lp-stoic-top">
                                        <span className="lp-stoic-subject">Prog Fundamentals</span>
                                        <span className="lp-stoic-badge lp-badge-project">
                                            Project
                                        </span>
                                    </div>
                                    <div className="lp-stoic-details">
                                        <p className="lp-stoic-title">
                                            Digital Vending Machine project, C++ source &amp; presentation.
                                        </p>
                                        <div className="lp-stoic-footer">
                                            <span className="lp-stoic-date">Created Date: Dec 6, 2026</span>
                                            <span className="lp-priority-tag lp-priority-now">Now</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mock-task-card lp-stoic-card lp-accent-quiz">
                                    <div className="lp-stoic-top">
                                        <span className="lp-stoic-subject">Applied Physics</span>
                                        <span className="lp-stoic-badge lp-badge-quiz">
                                            Quiz
                                        </span>
                                    </div>
                                    <div className="lp-stoic-details">
                                        <p className="lp-stoic-title">
                                            BJT working, real-world applications &amp; Q-point numericals.
                                        </p>
                                        <div className="lp-stoic-footer">
                                            <span className="lp-stoic-date">Created Date: Dec 6, 2026</span>
                                            <span className="lp-priority-tag lp-priority-high">High</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mock-task-card lp-stoic-card lp-accent-revise">
                                    <div className="lp-stoic-top">
                                        <span className="lp-stoic-subject">App. of Info. &amp; Comm. Tech.</span>
                                        <span className="lp-stoic-badge lp-badge-revise">
                                            Revise
                                        </span>
                                    </div>
                                    <div className="lp-stoic-details">
                                        <p className="lp-stoic-title">
                                            Complete AICT weekly outline and architecture fundamentals.
                                        </p>
                                        <div className="lp-stoic-footer">
                                            <span className="lp-stoic-date">Created Date: Dec 7, 2026</span>
                                            <span className="lp-priority-tag lp-priority-medium">Medium</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mock-task-card lp-stoic-card lp-accent-exam">
                                    <div className="lp-stoic-top">
                                        <span className="lp-stoic-subject">Functional English</span>
                                        <span className="lp-stoic-badge lp-badge-exam">
                                            Exam
                                        </span>
                                    </div>
                                    <div className="lp-stoic-details">
                                        <p className="lp-stoic-title">
                                            Semester finals essay structure, grammar &amp; comprehension prep.
                                        </p>
                                        <div className="lp-stoic-footer">
                                            <span className="lp-stoic-date">Created Date: Dec 10, 2026</span>
                                            <span className="lp-priority-tag lp-priority-low">Low</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="shell-right-mock">
                            <span className="lp-shell-right-title">
                                Daily Routine &amp; Tasks
                            </span>
                            {[
                                { tag: 'Development', text: 'Welcome top banner & landing showcase' },
                                { tag: 'Study', text: 'Prepare for December semester finals' },
                                { tag: 'Namaz', text: 'Maintain all 5 daily prayers on time' }
                            ].map((r, i) => (
                                <div key={i} className="lp-shell-routine-card">
                                    <div className="lp-shell-routine-tag">{r.tag}</div>
                                    <div className="lp-shell-routine-text">{r.text}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <main id="features-showcase" className="features-showcase-wrapper">
                <div className="section-intro-header">
                    <div className="eyebrow-pill">
                        <Flame size={13} />
                        <span>Interactive Architecture Tour</span>
                    </div>
                    <h2>Built Around How University Students Actually Work</h2>
                    <p>
                        Click inside the live interactive components below to test FocusDesk’s filtering,
                        week-by-week syllabus tracking, calendar scheduling, and daily habit checklists.
                    </p>
                </div>

                <article id="feat-tasks" className="feature-showcase-row">
                    <div className="feature-copy-col">
                        <div className="feature-eyebrow">
                            <LayoutDashboard size={13} />
                            <span>01 • University Tasks &amp; Taxonomy</span>
                        </div>
                        <h3>Structured Academic Cards with Multi-Filter Controls</h3>
                        <div className="feature-subheading">
                            Filter by subject, nature, priority, and date while keeping your board clean.
                        </div>
                        <p>
                            Stop digging through scattered notebooks and portal announcements. FocusDesk organizes
                            every coursework deliverable into scannable cards with custom subjects, task natures,
                            monochrome priority tags, and inline editing.
                        </p>
                        <ul className="feature-bullet-list">
                            <li>
                                <CheckCircle2 size={15} />
                                <span>Instant Subject &amp; Category toolbar filters (Try clicking the pills →)</span>
                            </li>
                            <li>
                                <CheckSquare size={15} />
                                <span>Customizable subjects, natures, and priorities with quick-create chips</span>
                            </li>
                            <li>
                                <RotateCcw size={15} />
                                <span>Complete, edit inline, duplicate, or remove tasks directly from each card</span>
                            </li>
                        </ul>
                    </div>

                    <div className="feature-visual-col">
                        <TasksHubPreview />
                    </div>
                </article>

                <article id="feat-outlines" className="feature-showcase-row reverse">
                    <div className="feature-copy-col">
                        <div className="feature-eyebrow">
                            <BookOpen size={13} />
                            <span>02 • 6-Subject Syllabus Tracker</span>
                        </div>
                        <h3>Interactive Semester Course Outlines</h3>
                        <div className="feature-subheading">
                            Track all 17 weeks of lectures across every enrolled course.
                        </div>
                        <p>
                            Each of your 6 core BSCS subjects—from Programming Fundamentals to Applied Physics—has
                            a dedicated syllabus breakdown. Click any week row to mark topics as covered and watch
                            your completion ratio update live.
                        </p>
                        <ul className="feature-bullet-list">
                            <li>
                                <CheckCircle2 size={15} />
                                <span>Click any week row in the preview to toggle Done / Pending status</span>
                            </li>
                            <li>
                                <Layers size={15} />
                                <span>Instant keyword search across all weekly topics and course codes</span>
                            </li>
                        </ul>
                    </div>

                    <div className="feature-visual-col">
                        <CourseOutlinesPreview />
                    </div>
                </article>

                <article id="feat-calendar" className="feature-showcase-row">
                    <div className="feature-copy-col">
                        <div className="feature-eyebrow">
                            <Calendar size={13} />
                            <span>03 • Multi-Month Academic Calendar</span>
                        </div>
                        <h3>Visual Deadline Mapping &amp; Day Manager</h3>
                        <div className="feature-subheading">
                            Color-coded task dots reveal busy exam weeks at a glance.
                        </div>
                        <p>
                            See how quizzes, project submissions, and final exams cluster across the month.
                            Selecting any day cell opens a split-view day manager so you can schedule new tasks
                            directly onto that date without switching views.
                        </p>
                        <ul className="feature-bullet-list">
                            <li>
                                <Calendar size={15} />
                                <span>Click December 5, 6, or 24 in the preview to inspect scheduled items</span>
                            </li>
                            <li>
                                <Sparkles size={15} />
                                <span>Unified priority tags and task natures across calendar and dashboard</span>
                            </li>
                        </ul>
                    </div>

                    <div className="feature-visual-col">
                        <AcademicCalendarPreview />
                    </div>
                </article>

                <article id="feat-routines" className="feature-showcase-row reverse lp-last-feature">
                    <div className="feature-copy-col">
                        <div className="feature-eyebrow">
                            <CheckSquare size={13} />
                            <span>04 • Daily Habits, Timetable &amp; Live Prayer Timer</span>
                        </div>
                        <h3>Balance University Lectures with Personal Discipline</h3>
                        <div className="feature-subheading">
                            Side-by-side daily routine checklists, department slots, and prayer countdowns.
                        </div>
                        <p>
                            Academic excellence thrives on daily consistency. FocusDesk pairs your BSCS department
                            timetable and room locations with a persistent daily habit checklist and a live
                            five-prayer countdown right in your top navigation bar.
                        </p>
                        <ul className="feature-bullet-list">
                            <li>
                                <Clock size={15} />
                                <span>Real-time Fajr-to-Isha countdown timer integrated into the workspace</span>
                            </li>
                            <li>
                                <MapPin size={15} />
                                <span>Complete slot-by-slot room numbers, lab schedules &amp; instructor directory</span>
                            </li>
                        </ul>
                    </div>

                    <div className="feature-visual-col">
                        <RoutineAndTimetablePreview />
                    </div>
                </article>
            </main>

            <section className="landing-cta-section">
                <div className="landing-cta-card">
                    <div className="eyebrow-pill lp-cta-eyebrow">
                        <Sparkles size={13} />
                        <span>Ready When You Are</span>
                    </div>
                    <h2>Step Into Your Distraction-Free Semester Workspace</h2>
                    <p>
                        Switch seamlessly between alabaster light mode and velvet obsidian dark mode.
                        All your tasks, outlines, and routines are saved locally and ready immediately.
                    </p>
                    <div className="lp-cta-actions">
                        <button
                            type="button"
                            className="fd-btn-primary lp-cta-btn-lg"
                            onClick={onLaunchApp}
                        >
                            <span>Open FocusDesk App</span>
                            <ArrowRight size={16} />
                        </button>
                        <button
                            type="button"
                            className="fd-btn-secondary lp-cta-btn-sec"
                            onClick={() => setDarkMode(!darkMode)}
                        >
                            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
                            <span>Preview {darkMode ? 'Light' : 'Dark'} Theme</span>
                        </button>
                    </div>
                </div>
            </section>

            <footer className="landing-footer">
                <div className="landing-footer-inner">
                    <div className="landing-brand">
                        <span className="landing-brand-badge">FD</span>
                        <span className="landing-brand-name">FocusDesk</span>
                    </div>

                    <p className="landing-footer-copy">
                        Crafted with precision by <strong>Muhammad Abdullah s/o Awlia Khan</strong> • BSCS Academic Workspace © 2026
                    </p>

                    <button
                        type="button"
                        className="fd-btn-secondary"
                        onClick={() => containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
                    >
                        Back to Top ↑
                    </button>
                </div>
            </footer>
        </div>
    );
}