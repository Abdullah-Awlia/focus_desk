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
    Archive,
    CheckCircle2,
    Circle,
    Cpu,
    Code,
    Atom,
    BookText,
    RotateCcw,
    MapPin,
    User,
    Layers,
    Flame
} from 'lucide-react';
import './LandingPage.css';

gsap.registerPlugin(ScrollTrigger);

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
            title: 'Master complete AICT weekly outline and architecture fundamentals for midterm prep.',
            date: 'Dec 6, 2026',
            bg: 'rgba(245, 158, 11, 0.14)',
            color: '#d97706'
        },
        {
            id: 2,
            subject: 'Prog Fundamentals',
            shortSub: 'PF',
            nature: 'Project',
            title: 'Digital Vending Machine C++ implementation, technical documentation & presentation.',
            date: 'Dec 8, 2026',
            bg: 'rgba(14, 165, 233, 0.14)',
            color: '#0284c7'
        },
        {
            id: 3,
            subject: 'Applied Physics',
            shortSub: 'Physics',
            nature: 'Quiz',
            title: 'BJT (Bipolar Junction Transistor) working, load-line analysis, and Q-point numericals.',
            date: 'Dec 10, 2026',
            bg: 'rgba(168, 85, 247, 0.14)',
            color: '#9333ea'
        },
        {
            id: 4,
            subject: 'App. of Info. & Comm. Tech.',
            shortSub: 'AICT',
            nature: 'Exam',
            title: '1st Semester Final Examinations begin January 4th — structured revision block.',
            date: 'Jan 4, 2027',
            bg: 'rgba(239, 68, 68, 0.14)',
            color: '#dc2626'
        }
    ];

    const filtered = selectedSubject === 'All'
        ? sampleTasks
        : sampleTasks.filter(t => t.shortSub === selectedSubject);

    return (
        <div className="feature-visual-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--text-heading)' }}>
                    University Tasks & Events
                </span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600' }}>
                    {filtered.length} active cards
                </span>
            </div>

            <div className="mock-pill-row">
                {['All', 'AICT', 'PF', 'Physics'].map(sub => (
                    <button
                        key={sub}
                        type="button"
                        className={`mock-filter-pill ${selectedSubject === sub ? 'active' : ''}`}
                        onClick={() => setSelectedSubject(sub)}
                    >
                        {sub === 'All' ? 'All Subjects' : sub}
                    </button>
                ))}
            </div>

            <div className="mock-task-grid">
                {filtered.map(task => (
                    <div key={task.id} className="mock-task-card">
                        <div>
                            <div className="mock-task-header">
                                <span className="mock-subject-tag">{task.shortSub}</span>
                                <span
                                    className="mock-nature-badge"
                                    style={{ backgroundColor: task.bg, color: task.color }}
                                >
                                    {task.nature}
                                </span>
                            </div>
                            <p style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-heading)', marginTop: '8px', lineHeight: '1.45' }}>
                                {task.title}
                            </p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '6px', borderTop: '1px solid var(--border-light)' }}>
                            <span style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: '600' }}>
                                {task.date}
                            </span>
                            <CheckCircle2 size={14} style={{ color: 'var(--text-muted)' }} />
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
        <div className="feature-visual-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                    <div style={{ fontSize: '13.5px', fontWeight: '800', color: 'var(--text-heading)' }}>
                        Programming Fundamentals
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600' }}>
                        # CSPF-126 • Ms. Sadia Zahra
                    </div>
                </div>
                <span style={{
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    fontSize: '11px',
                    fontWeight: '800',
                    color: 'var(--text-heading)'
                }}>
                    {doneCount} / {weeks.length} Weeks Covered
                </span>
            </div>

            <div>
                {weeks.map(w => (
                    <div key={w.id} className="mock-week-row" onClick={() => toggleWeek(w.id)}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                            <span className="mock-week-badge">{w.label}</span>
                            <span style={{
                                fontSize: '11.5px',
                                fontWeight: '600',
                                color: w.done ? 'var(--text-muted)' : 'var(--text-heading)',
                                textDecoration: w.done ? 'line-through' : 'none',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                            }}>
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
        5: [{ title: 'Applied Physics BJT Quiz', type: 'Quiz', color: '#a855f7' }],
        6: [
            { title: 'AICT Full Outline Revision', type: 'Revise', color: '#f59e0b' },
            { title: 'Digital Vending Machine C++', type: 'Project', color: '#0ea5e9' },
            { title: 'PF Presentation Deck', type: 'Presentation', color: '#10b981' }
        ],
        24: [{ title: '1st Semester Final Exams Prep', type: 'Exam', color: '#ef4444' }]
    };

    const days = Array.from({ length: 28 }, (_, i) => i + 1);

    return (
        <div className="feature-visual-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-heading)' }}>
                    December 2026 — Academic Schedule
                </span>
                <span style={{ fontSize: '10.5px', fontWeight: '700', color: 'var(--text-muted)' }}>
                    Click highlighted dates
                </span>
            </div>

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
                                    {events.map((ev, idx) => (
                                        <span key={idx} className="mock-dot" style={{ backgroundColor: ev.color }} />
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <div style={{
                marginTop: '12px',
                padding: '10px 12px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '8px'
            }}>
                <span style={{ fontSize: '11.5px', fontWeight: '800', color: 'var(--text-heading)' }}>
                    Dec {selectedDay}, 2026:
                </span>
                <span style={{ fontSize: '11.5px', fontWeight: '600', color: 'var(--text-muted)' }}>
                    {dayDetails[selectedDay]
                        ? dayDetails[selectedDay].map(e => e.title).join(' • ')
                        : 'No scheduled deadlines — open study block'}
                </span>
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
        <div className="feature-visual-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '12.5px', fontWeight: '800', color: 'var(--text-heading)' }}>
                    Daily Routine & Habit Checklists
                </span>
                <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)' }}>
                    BSCS 1-Blue • Room 27
                </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
                {habits.map(item => (
                    <div
                        key={item.id}
                        className="mock-week-row"
                        style={{ marginBottom: 0 }}
                        onClick={() => toggleHabit(item.id)}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            {item.done
                                ? <CheckCircle2 size={15} style={{ color: 'var(--text-heading)' }} />
                                : <Circle size={15} style={{ color: 'var(--text-muted)' }} />
                            }
                            <span className="mock-week-badge">{item.tag}</span>
                            <span style={{
                                fontSize: '12px',
                                fontWeight: '600',
                                color: item.done ? 'var(--text-muted)' : 'var(--text-heading)',
                                textDecoration: item.done ? 'line-through' : 'none'
                            }}>
                                {item.text}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Mini Timetable Slot Strip */}
            <div style={{
                padding: '10px 14px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '8px'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Clock size={14} style={{ color: 'var(--text-heading)' }} />
                    <span style={{ fontSize: '11.5px', fontWeight: '800', color: 'var(--text-heading)' }}>
                        09:50 AM – 11:05 AM
                    </span>
                    <span style={{ fontSize: '11.5px', fontWeight: '600', color: 'var(--text-body)' }}>
                        Prog Fundamentals (Lab)
                    </span>
                </div>
                <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)' }}>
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
            // 1. Continuous Aurora Smoke Drift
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

            // 2. Hero Entrance Stagger
            gsap.from('.hero-anim-item', {
                y: 28,
                opacity: 0,
                duration: 0.75,
                stagger: 0.1,
                ease: 'power3.out'
            });

            // 3. ScrollTrigger Animations for Each Feature Section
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

            // 4. CTA Card Scroll Reveal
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
            {/* Animated Aurora Smoke & Architectural Grid Background */}
            <div className="landing-aurora-stage">
                <div className="landing-grid-overlay" />
                <div className="aurora-smoke aurora-smoke-1" />
                <div className="aurora-smoke aurora-smoke-2" />
                <div className="aurora-smoke aurora-smoke-3" />
            </div>

            {/* =====================================================
                1. SLEEK 56PX TOP NAVBAR
            ===================================================== */}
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
                            Routines & Timetable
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

            {/* =====================================================
                2. HIGH-RESOLUTION HERO SECTION
            ===================================================== */}
            <section className="landing-hero">
                <div className="eyebrow-pill hero-anim-item">
                    <Sparkles size={13} />
                    <span>Academic Command Center • By Muhammad Abdullah s/o Awlia Khan</span>
                </div>

                <h1 className="hero-anim-item">
                    Every Lecture, Deadline, and Daily Habit in One Harmonious Desk.
                </h1>

                <p className="hero-anim-item">
                    FocusDesk unifies Pinterest-style university task cards, interactive 6-subject semester
                    outlines, multi-month academic calendars, and daily routine tracking into a zero-clutter workspace.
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

                {/* Live Architectural Workbench Preview */}
                <div className="hero-architecture-shell hero-anim-item">
                    <div className="hero-shell-topbar">
                        <div className="shell-window-dots">
                            <span className="shell-dot" />
                            <span className="shell-dot" />
                            <span className="shell-dot" />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)' }}>
                            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#22c55e' }} />
                            <span>Live Prayer Sync • Fajr 05:12 → Next Dhuhr 12:08</span>
                        </div>
                        <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-heading)' }}>
                            BSCS Semester 1
                        </span>
                    </div>

                    <div className="hero-shell-body">
                        {/* Left Mini Sidebar */}
                        <div className="shell-sidebar-mock">
                            <span style={{ fontSize: '9.5px', fontWeight: '800', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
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
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            padding: '8px 10px',
                                            borderRadius: 'var(--radius-sm)',
                                            background: idx === 1 ? 'var(--bg-subtle)' : 'transparent',
                                            fontSize: '11px',
                                            fontWeight: '700',
                                            color: 'var(--text-heading)'
                                        }}
                                    >
                                        <Icon size={13} />
                                        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {c.name}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Center Mini Dashboard */}
                        <div className="shell-center-mock">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-heading)' }}>
                                    Good morning, Muhammad Abdullah s/o Awlia Khan
                                </span>
                                <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)' }}>
                                    Sunday, Dec 6
                                </span>
                            </div>

                            <div className="mock-task-grid">
                                <div className="mock-task-card">
                                    <div className="mock-task-header">
                                        <span className="mock-subject-tag">PROG FUNDAMENTALS</span>
                                        <span className="mock-nature-badge" style={{ background: 'rgba(14,165,233,0.14)', color: '#0284c7' }}>
                                            PROJECT
                                        </span>
                                    </div>
                                    <p style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-heading)' }}>
                                        Digital Vending Machine project, C++ source & presentation.
                                    </p>
                                </div>
                                <div className="mock-task-card">
                                    <div className="mock-task-header">
                                        <span className="mock-subject-tag">APPLIED PHYSICS</span>
                                        <span className="mock-nature-badge" style={{ background: 'rgba(168,85,247,0.14)', color: '#9333ea' }}>
                                            QUIZ
                                        </span>
                                    </div>
                                    <p style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-heading)' }}>
                                        BJT working, real-world applications & Q-point numericals.
                                    </p>
                                </div>
                            </div>

                            <div style={{
                                marginTop: 'auto',
                                padding: '10px 14px',
                                border: '1px dashed var(--border-strong)',
                                borderRadius: 'var(--radius-md)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                fontSize: '11.5px',
                                fontWeight: '700',
                                color: 'var(--text-muted)'
                            }}>
                                <Archive size={14} />
                                <span>Done Basket (5) — Drag any completed task card here to archive</span>
                            </div>
                        </div>

                        {/* Right Mini Routine Column */}
                        <div className="shell-right-mock">
                            <span style={{ fontSize: '11.5px', fontWeight: '800', color: 'var(--text-heading)' }}>
                                Daily Routine & Tasks
                            </span>
                            {[
                                { tag: 'Development', text: 'Welcome top banner & landing showcase' },
                                { tag: 'Study', text: 'Prepare for December semester finals' },
                                { tag: 'Namaz', text: 'Maintain all 5 daily prayers on time' }
                            ].map((r, i) => (
                                <div
                                    key={i}
                                    style={{
                                        padding: '9px 10px',
                                        background: 'var(--bg-subtle)',
                                        border: '1px solid var(--border-light)',
                                        borderRadius: 'var(--radius-sm)',
                                        fontSize: '11px'
                                    }}
                                >
                                    <div style={{ fontWeight: '800', color: 'var(--text-heading)', marginBottom: '2px' }}>
                                        {r.tag}
                                    </div>
                                    <div style={{ color: 'var(--text-muted)', fontWeight: '500' }}>{r.text}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* =====================================================
                3. FEATURES SHOWCASE (LARGEST SECTION — LIVE COMPONENTS)
            ===================================================== */}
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

                {/* FEATURE 1: UNIVERSITY TASKS & DUAL FILTERS */}
                <article id="feat-tasks" className="feature-showcase-row">
                    <div className="feature-copy-col">
                        <div className="feature-eyebrow">
                            <LayoutDashboard size={13} />
                            <span>01 • University Tasks & Done Basket</span>
                        </div>
                        <h3>Pinterest-Style Academic Cards with Dual Filtering</h3>
                        <div className="feature-subheading">
                            Isolate assignments, quizzes, exams, and labs in a single click.
                        </div>
                        <p>
                            Stop digging through scattered notebooks and portal announcements. FocusDesk organizes
                            every coursework deliverable into scannable cards tagged by subject and task nature,
                            complete with drag-and-drop archiving into the Done Basket.
                        </p>
                        <ul className="feature-bullet-list">
                            <li>
                                <CheckCircle2 size={15} style={{ color: 'var(--text-heading)' }} />
                                <span>Instant Subject & Category toolbar filters (Try clicking the pills →)</span>
                            </li>
                            <li>
                                <Archive size={15} style={{ color: 'var(--text-heading)' }} />
                                <span>Drag-and-drop Done Basket with one-click task restoration</span>
                            </li>
                            <li>
                                <RotateCcw size={15} style={{ color: 'var(--text-heading)' }} />
                                <span>Confetti celebration bursts upon completing major milestones</span>
                            </li>
                        </ul>
                    </div>

                    <div className="feature-visual-col">
                        <TasksHubPreview />
                    </div>
                </article>

                {/* FEATURE 2: INTERACTIVE COURSE OUTLINES */}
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
                                <CheckCircle2 size={15} style={{ color: 'var(--text-heading)' }} />
                                <span>Click any week row in the preview to toggle Done / Pending status</span>
                            </li>
                            <li>
                                <Layers size={15} style={{ color: 'var(--text-heading)' }} />
                                <span>Instant keyword search across all weekly topics and course codes</span>
                            </li>
                        </ul>
                    </div>

                    <div className="feature-visual-col">
                        <CourseOutlinesPreview />
                    </div>
                </article>

                {/* FEATURE 3: ACADEMIC CALENDAR HUB */}
                <article id="feat-calendar" className="feature-showcase-row">
                    <div className="feature-copy-col">
                        <div className="feature-eyebrow">
                            <Calendar size={13} />
                            <span>03 • Multi-Month Academic Calendar</span>
                        </div>
                        <h3>Visual Deadline Mapping & Day Manager</h3>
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
                                <Calendar size={15} style={{ color: 'var(--text-heading)' }} />
                                <span>Click December 5, 6, or 24 in the preview to inspect scheduled items</span>
                            </li>
                            <li>
                                <Sparkles size={15} style={{ color: 'var(--text-heading)' }} />
                                <span>Unified color legend across Assignments, Quizzes, Projects & Exams</span>
                            </li>
                        </ul>
                    </div>

                    <div className="feature-visual-col">
                        <AcademicCalendarPreview />
                    </div>
                </article>

                {/* FEATURE 4: DAILY ROUTINES, TIMETABLE & PRAYER SYNC */}
                <article id="feat-routines" className="feature-showcase-row reverse" style={{ marginBottom: 0 }}>
                    <div className="feature-copy-col">
                        <div className="feature-eyebrow">
                            <CheckSquare size={13} />
                            <span>04 • Daily Habits, Timetable & Live Prayer Timer</span>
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
                                <Clock size={15} style={{ color: 'var(--text-heading)' }} />
                                <span>Real-time Fajr-to-Isha countdown timer integrated into the workspace</span>
                            </li>
                            <li>
                                <MapPin size={15} style={{ color: 'var(--text-heading)' }} />
                                <span>Complete slot-by-slot room numbers, lab schedules & instructor directory</span>
                            </li>
                        </ul>
                    </div>

                    <div className="feature-visual-col">
                        <RoutineAndTimetablePreview />
                    </div>
                </article>
            </main>

            {/* =====================================================
                4. DEDICATED CALL-TO-ACTION SECTION
            ===================================================== */}
            <section className="landing-cta-section">
                <div className="landing-cta-card">
                    <div className="eyebrow-pill" style={{ marginBottom: '18px' }}>
                        <Sparkles size={13} />
                        <span>Ready When You Are</span>
                    </div>
                    <h2>Step Into Your Distraction-Free Semester Workspace</h2>
                    <p>
                        Switch seamlessly between alabaster light mode and velvet obsidian dark mode.
                        All your tasks, outlines, and routines are saved locally and ready immediately.
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <button
                            type="button"
                            className="fd-btn-primary"
                            style={{ padding: '14px 30px', fontSize: '14.5px' }}
                            onClick={onLaunchApp}
                        >
                            <span>Open FocusDesk App</span>
                            <ArrowRight size={16} />
                        </button>
                        <button
                            type="button"
                            className="fd-btn-secondary"
                            style={{ padding: '14px 24px', fontSize: '14.5px' }}
                            onClick={() => setDarkMode(!darkMode)}
                        >
                            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
                            <span>Preview {darkMode ? 'Light' : 'Dark'} Theme</span>
                        </button>
                    </div>
                </div>
            </section>

            {/* =====================================================
                5. FOOTER
            ===================================================== */}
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