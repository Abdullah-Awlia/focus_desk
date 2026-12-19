import React, { useState, useRef, useEffect } from 'react';
import {
    LayoutDashboard,
    Clock,
    Calendar,
    BookOpen,
    ChevronDown,
    Archive,
    Bell,
    Settings,
    Layers,
    LayoutGrid,
    Sun,
    Moon,
    Type,
    ExternalLink,
    Trash2,
    SlidersHorizontal,
    RotateCcw
} from 'lucide-react';
import './Navbar.css';
import NamazIndicator from './NamazIndicator';

const DEFAULT_COURSES = [
    'App. of Info. & Comm. Tech.',
    'Prog Fundamentals',
    'Applied Physics',
    'Functional English',
    'Pak Studies',
    'Islamic Studies'
];

const SANS_STACK = "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const MONO_STACK = "'Fira Code', ui-monospace, SFMono-Regular, monospace";

const namazTimings = [
    { name: 'Fajr', hours24: 5, minutes: 12, display12: '5:12 AM' },
    { name: 'Dhuhr', hours24: 12, minutes: 8, display12: '12:08 PM' },
    { name: 'Asr', hours24: 15, minutes: 20, display12: '3:20 PM' },
    { name: 'Maghrib', hours24: 17, minutes: 32, display12: '5:32 PM' },
    { name: 'Isha', hours24: 18, minutes: 52, display12: '6:52 PM' }
];

export default function Navbar({
    activeTab,
    setActiveTab,
    courses = DEFAULT_COURSES,
    selectedCourse,
    onSelectCourse,
    onToggleDoneBasket,
    completedCount = 0,
    unreadNotificationsCount = 0,
    isNotificationsOpen = false,
    onToggleNotifications,
    darkMode = false,
    onToggleTheme,
    dashViewMode = 'subject_grouped',
    setDashViewMode,
    fontFamily = SANS_STACK,
    setFontFamily,
    onOpenLanding,
    uniTaskCount = 0,
    dailyTaskCount = 0,
    onDeleteAllUniTasks,
    onDeleteAllDailyTasks,
    onResetDashboardFilters
}) {
    const [isCoursesOpen, setIsCoursesOpen] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [currentNamaz, setCurrentNamaz] = useState(namazTimings[0]);
    const [nextNamaz, setNextNamaz] = useState(namazTimings[1]);
    const [countdown, setCountdown] = useState('00:00:00');

    const courseMenuRef = useRef(null);
    const settingsMenuRef = useRef(null);

    const isMonoFont = String(fontFamily || '').toLowerCase().includes('fira code');

    useEffect(() => {
        const updateCountdown = () => {
            const now = new Date();
            const currentMinutes = now.getHours() * 60 + now.getMinutes();

            let nextIndex = namazTimings.findIndex((n) => n.hours24 * 60 + n.minutes > currentMinutes);
            let rolledOver = false;

            if (nextIndex === -1) {
                nextIndex = 0;
                rolledOver = true;
            }

            const currentIndex = (nextIndex - 1 + namazTimings.length) % namazTimings.length;
            setCurrentNamaz(namazTimings[currentIndex]);
            setNextNamaz(namazTimings[nextIndex]);

            const target = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate() + (rolledOver ? 1 : 0),
                namazTimings[nextIndex].hours24,
                namazTimings[nextIndex].minutes,
                0,
                0
            );

            const diffMs = Math.max(0, target.getTime() - now.getTime());
            const hours = Math.floor(diffMs / 3600000).toString().padStart(2, '0');
            const mins = Math.floor((diffMs % 3600000) / 60000).toString().padStart(2, '0');
            const secs = Math.floor((diffMs % 60000) / 1000).toString().padStart(2, '0');

            setCountdown(`${hours}:${mins}:${secs}`);
        };

        updateCountdown();
        const interval = setInterval(updateCountdown, 1000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (courseMenuRef.current && !courseMenuRef.current.contains(e.target)) {
                setIsCoursesOpen(false);
            }
            if (settingsMenuRef.current && !settingsMenuRef.current.contains(e.target)) {
                setIsSettingsOpen(false);
            }
        };
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                setIsCoursesOpen(false);
                setIsSettingsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleEscape);
        };
    }, []);

    const handleSelectSubject = (courseName) => {
        setIsCoursesOpen(false);
        if (onSelectCourse) {
            onSelectCourse(courseName);
        } else {
            setActiveTab('courses');
        }
    };

    const handleSelectViewMode = (mode) => {
        if (typeof setDashViewMode === 'function') {
            setDashViewMode(mode);
        }
        try {
            localStorage.setItem('focusdesk_dash_view_mode', mode);
        } catch {
            // ignore
        }
        setActiveTab('dashboard');
        setIsSettingsOpen(false);
    };

    const handleToggleFontFamily = () => {
        const nextFont = isMonoFont ? SANS_STACK : MONO_STACK;
        if (typeof setFontFamily === 'function') {
            setFontFamily(nextFont);
        }
        document.documentElement.style.setProperty('--font-sans', nextFont);
        document.body.style.fontFamily = nextFont;
        try {
            localStorage.setItem('focusdesk_font_family', nextFont);
        } catch {
            // ignore
        }
        setIsSettingsOpen(false);
    };

    return (
        <header className="navbar-container">
            <div className="navbar-inner">
                <nav className="navbar-tabs" aria-label="Primary Navigation">
                    <button
                        type="button"
                        className={`nav-tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
                        onClick={() => setActiveTab('dashboard')}
                    >
                        <LayoutDashboard size={14} />
                        <span>Dashboard</span>
                    </button>

                    <button
                        type="button"
                        className={`nav-tab-btn ${activeTab === 'timetable' ? 'active' : ''}`}
                        onClick={() => setActiveTab('timetable')}
                    >
                        <Clock size={14} />
                        <span>Timetable</span>
                    </button>

                    <button
                        type="button"
                        className={`nav-tab-btn ${activeTab === 'calendar' ? 'active' : ''}`}
                        onClick={() => setActiveTab('calendar')}
                    >
                        <Calendar size={14} />
                        <span>Calendar</span>
                    </button>

                    <div className="nav-dropdown-wrap" ref={courseMenuRef}>
                        <button
                            type="button"
                            className={`nav-tab-btn ${activeTab === 'courses' ? 'active' : ''}`}
                            aria-expanded={isCoursesOpen}
                            aria-haspopup="menu"
                            onClick={() => {
                                setIsSettingsOpen(false);
                                setIsCoursesOpen((prev) => !prev);
                            }}
                        >
                            <BookOpen size={14} />
                            <span>Course Outlines</span>
                            <ChevronDown
                                size={13}
                                className={`nav-chevron ${isCoursesOpen ? 'is-rotated' : ''}`}
                            />
                        </button>

                        {isCoursesOpen && (
                            <div className="nav-courses-menu" role="menu">
                                <div className="nav-courses-title">Open Subject Outline ({courses.length})</div>
                                {courses.map((courseName) => {
                                    const isSelected = activeTab === 'courses' && selectedCourse === courseName;
                                    return (
                                        <button
                                            key={courseName}
                                            type="button"
                                            role="menuitem"
                                            className={`nav-course-option ${isSelected ? 'is-selected' : ''}`}
                                            onClick={() => handleSelectSubject(courseName)}
                                        >
                                            <span>{courseName}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        className="nav-tab-btn basket-tab-btn"
                        onClick={onToggleDoneBasket}
                    >
                        <Archive size={14} />
                        <span>Completed Tasks</span>
                        <span className="basket-badge-count">{completedCount}</span>
                    </button>

                    <button
                        type="button"
                        className={`nav-tab-btn notif-tab-btn ${isNotificationsOpen ? 'active' : ''}`}
                        onClick={onToggleNotifications}
                        aria-label="Reminders and Namaz Alerts"
                    >
                        <Bell size={14} />
                        <span>Alerts &amp; Namaz</span>
                        {unreadNotificationsCount > 0 && (
                            <span className="basket-badge-count">{unreadNotificationsCount}</span>
                        )}
                    </button>

                    <div className="nav-dropdown-wrap" ref={settingsMenuRef}>
                        <button
                            type="button"
                            className={`nav-tab-btn ${activeTab === 'settings' || isSettingsOpen ? 'active' : ''}`}
                            aria-expanded={isSettingsOpen}
                            aria-haspopup="menu"
                            onClick={() => {
                                setIsCoursesOpen(false);
                                setIsSettingsOpen((prev) => !prev);
                            }}
                        >
                            <Settings size={14} />
                            <span>Settings Menu</span>
                            <ChevronDown
                                size={13}
                                className={`nav-chevron ${isSettingsOpen ? 'is-rotated' : ''}`}
                            />
                        </button>

                        {isSettingsOpen && (
                            <div className="nav-settings-menu" role="menu">
                                <div className="nav-courses-title">Dashboard Layout</div>
                                <button
                                    type="button"
                                    role="menuitem"
                                    className={`nav-menu-row ${dashViewMode === 'subject_grouped' ? 'is-selected' : ''}`}
                                    onClick={() => handleSelectViewMode('subject_grouped')}
                                >
                                    <Layers size={13} />
                                    <span>View: Group by Subject</span>
                                </button>
                                <button
                                    type="button"
                                    role="menuitem"
                                    className={`nav-menu-row ${dashViewMode === 'cards' ? 'is-selected' : ''}`}
                                    onClick={() => handleSelectViewMode('cards')}
                                >
                                    <LayoutGrid size={13} />
                                    <span>View: Flat Task Cards</span>
                                </button>

                                {typeof onResetDashboardFilters === 'function' && (
                                    <button
                                        type="button"
                                        role="menuitem"
                                        className="nav-menu-row"
                                        onClick={() => {
                                            onResetDashboardFilters();
                                            setActiveTab('dashboard');
                                            setIsSettingsOpen(false);
                                        }}
                                    >
                                        <RotateCcw size={13} />
                                        <span>Reset Search &amp; Filters</span>
                                    </button>
                                )}

                                <div className="nav-menu-divider" />
                                <div className="nav-courses-title">Theme &amp; Typography</div>

                                <button
                                    type="button"
                                    role="menuitem"
                                    className="nav-menu-row"
                                    onClick={() => {
                                        if (onToggleTheme) onToggleTheme();
                                        setIsSettingsOpen(false);
                                    }}
                                >
                                    {darkMode ? <Sun size={13} /> : <Moon size={13} />}
                                    <span>{darkMode ? 'Switch to Light Theme' : 'Switch to Dark Theme'}</span>
                                </button>

                                <button
                                    type="button"
                                    role="menuitem"
                                    className="nav-menu-row"
                                    onClick={handleToggleFontFamily}
                                >
                                    <Type size={13} />
                                    <span>{isMonoFont ? 'Font: Fira Code (Switch to Sans)' : 'Font: Plus Jakarta (Switch to Mono)'}</span>
                                </button>

                                <div className="nav-menu-divider" />
                                <div className="nav-courses-title">Pages</div>

                                <button
                                    type="button"
                                    role="menuitem"
                                    className="nav-menu-row"
                                    onClick={() => {
                                        setIsSettingsOpen(false);
                                        if (onOpenLanding) onOpenLanding();
                                        else setActiveTab('landing');
                                    }}
                                >
                                    <ExternalLink size={13} />
                                    <span>Open Landing Page</span>
                                </button>

                                <button
                                    type="button"
                                    role="menuitem"
                                    className={`nav-menu-row is-primary ${activeTab === 'settings' ? 'is-selected' : ''}`}
                                    onClick={() => {
                                        setIsSettingsOpen(false);
                                        setActiveTab('settings');
                                    }}
                                >
                                    <SlidersHorizontal size={13} />
                                    <span>Open Profile &amp; Palette Page</span>
                                </button>

                                <div className="nav-menu-divider" />
                                <div className="nav-courses-title">Bulk Task Actions</div>

                                <button
                                    type="button"
                                    role="menuitem"
                                    className="nav-menu-row is-danger"
                                    disabled={uniTaskCount === 0}
                                    onClick={() => {
                                        setIsSettingsOpen(false);
                                        if (onDeleteAllUniTasks) onDeleteAllUniTasks();
                                    }}
                                >
                                    <Trash2 size={13} />
                                    <span>Delete All University Tasks ({uniTaskCount})</span>
                                </button>

                                <button
                                    type="button"
                                    role="menuitem"
                                    className="nav-menu-row is-danger"
                                    disabled={dailyTaskCount === 0}
                                    onClick={() => {
                                        setIsSettingsOpen(false);
                                        if (onDeleteAllDailyTasks) onDeleteAllDailyTasks();
                                    }}
                                >
                                    <Trash2 size={13} />
                                    <span>Delete All Daily Tasks ({dailyTaskCount})</span>
                                </button>
                            </div>
                        )}
                    </div>
                </nav>

                <div className="navbar-right">
                    <div className="namaz-live-widget" aria-label="12-hour Namaz schedule">
                        <NamazIndicator />

                        <span className="namaz-inline-item">
                            <span className="namaz-label">Now</span>
                            <span className="namaz-name">{currentNamaz.name}</span>
                            <span className="namaz-time">{currentNamaz.display12}</span>
                        </span>

                        <span className="namaz-divider" />

                        <span className="namaz-inline-item">
                            <span className="namaz-label">Next</span>
                            <span className="namaz-name">{nextNamaz.name}</span>
                            <span className="namaz-time">{nextNamaz.display12}</span>
                        </span>

                        <span className="namaz-divider" />

                        <span className="namaz-inline-item namaz-countdown">
                            <span className="namaz-label">Left</span>
                            <span className="namaz-timer">{countdown}</span>
                        </span>
                    </div>
                </div>
            </div>
        </header>
    );
}