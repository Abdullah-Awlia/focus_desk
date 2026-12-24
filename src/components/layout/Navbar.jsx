import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
    LayoutDashboard,
    Clock,
    Calendar,
    BookOpen,
    StickyNote,
    ChevronDown,
    Archive,
    Bell,
    Settings,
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
import useFloatingPosition from '../../hooks/useFloatingPosition';
import MenuScrollHint, { useMenuScrollState } from '../shared/MenuScrollHint';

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

const PRAYER_ORDER = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

const FALLBACK_NAMAZ_TIMES = {
    Fajr: '05:40',
    Dhuhr: '12:12',
    Asr: '15:41',
    Maghrib: '17:18',
    Isha: '18:43'
};

const parseHHMM = (hhmm) => {
    if (!hhmm || typeof hhmm !== 'string' || !hhmm.includes(':')) return null;
    const [hStr, mStr] = hhmm.split(':');
    const hours24 = Number(hStr);
    const minutes = Number(mStr);
    if (Number.isNaN(hours24) || Number.isNaN(minutes)) return null;
    const suffix = hours24 >= 12 ? 'PM' : 'AM';
    const h12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
    return {
        hours24,
        minutes,
        totalMins: hours24 * 60 + minutes,
        display12: `${h12}:${String(minutes).padStart(2, '0')} ${suffix}`
    };
};

export default function Navbar({
    activeTab,
    setActiveTab,
    courses = DEFAULT_COURSES,
    selectedCourse,
    onSelectCourse,
    onToggleDoneBasket,
    completedCount = 0,
    namazTimes,
    totalAlertsCount = 0,
    isNotificationsOpen = false,
    onToggleNotifications,
    darkMode = false,
    onToggleTheme,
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
    const [countdown, setCountdown] = useState('00:00:00');
    const [clockMins, setClockMins] = useState(() => {
        const now = new Date();
        return now.getHours() * 60 + now.getMinutes();
    });

    const courseMenuRef = useRef(null);
    const settingsMenuRef = useRef(null);
    const courseTriggerRef = useRef(null);
    const settingsTriggerRef = useRef(null);
    const coursePortalRef = useRef(null);
    const settingsPortalRef = useRef(null);
    const coursePosition = useFloatingPosition(isCoursesOpen, courseTriggerRef, coursePortalRef, 'left');
    const settingsPosition = useFloatingPosition(isSettingsOpen, settingsTriggerRef, settingsPortalRef, 'left');
    const courseMenuScroll = useMenuScrollState(coursePortalRef, isCoursesOpen, courses.length);
    const settingsMenuScroll = useMenuScrollState(
        settingsPortalRef,
        isSettingsOpen,
        `${activeTab}-${uniTaskCount}-${dailyTaskCount}-${typeof onResetDashboardFilters === 'function'}`
    );

    const isMonoFont = String(fontFamily || '').toLowerCase().includes('fira code');

    const scheduleList = useMemo(() => {
        const source = namazTimes && typeof namazTimes === 'object' ? namazTimes : FALLBACK_NAMAZ_TIMES;
        return PRAYER_ORDER
            .map((name) => {
                const parsed = parseHHMM(source[name] || FALLBACK_NAMAZ_TIMES[name]);
                return parsed ? { name, ...parsed } : null;
            })
            .filter(Boolean);
    }, [namazTimes]);

    const { currentNamaz, nextNamaz } = useMemo(() => {
        if (scheduleList.length === 0) {
            return {
                currentNamaz: { name: 'Fajr', display12: '5:40 AM', hours24: 5, minutes: 40 },
                nextNamaz: { name: 'Dhuhr', display12: '12:12 PM', hours24: 12, minutes: 12 }
            };
        }
        let nextIdx = scheduleList.findIndex((p) => p.totalMins > clockMins);
        if (nextIdx === -1) nextIdx = 0;
        const currIdx = (nextIdx - 1 + scheduleList.length) % scheduleList.length;
        return {
            currentNamaz: scheduleList[currIdx],
            nextNamaz: scheduleList[nextIdx]
        };
    }, [scheduleList, clockMins]);

    useEffect(() => {
        const updateCountdown = () => {
            const now = new Date();
            const currentMinutes = now.getHours() * 60 + now.getMinutes();
            setClockMins(currentMinutes);

            if (scheduleList.length === 0) return;

            let nextIndex = scheduleList.findIndex((n) => n.totalMins > currentMinutes);
            let rolledOver = false;
            if (nextIndex === -1) {
                nextIndex = 0;
                rolledOver = true;
            }

            const targetPrayer = scheduleList[nextIndex];
            const target = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate() + (rolledOver ? 1 : 0),
                targetPrayer.hours24,
                targetPrayer.minutes,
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
    }, [scheduleList]);

    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (
                courseMenuRef.current &&
                !courseMenuRef.current.contains(e.target) &&
                !coursePortalRef.current?.contains(e.target)
            ) {
                setIsCoursesOpen(false);
            }
            if (
                settingsMenuRef.current &&
                !settingsMenuRef.current.contains(e.target) &&
                !settingsPortalRef.current?.contains(e.target)
            ) {
                setIsSettingsOpen(false);
            }
        };
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                setIsCoursesOpen(false);
                setIsSettingsOpen(false);
            }
        };
        document.addEventListener('pointerdown', handleOutsideClick);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('pointerdown', handleOutsideClick);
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

    const handleToggleFontFamily = () => {
        const nextFont = isMonoFont ? SANS_STACK : MONO_STACK;
        if (typeof setFontFamily === 'function') {
            setFontFamily(nextFont);
        }
        setIsSettingsOpen(false);
    };

    return (
        <header className="navbar-container">
            <div className="navbar-inner">
                <nav className="navbar-tabs" aria-label="Primary Navigation">
                    <button
                        type="button"
                        className="navbar-brand"
                        onClick={() => setActiveTab('dashboard')}
                        aria-label="FocusDesk dashboard"
                        title="FocusDesk"
                    >
                        <span className="navbar-brand-icon">
                            <img src="./focusdesk.svg" alt="" />
                        </span>
                    </button>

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
                            ref={courseTriggerRef}
                            type="button"
                            className={`nav-tab-btn ${activeTab === 'courses' || isCoursesOpen ? 'active' : ''}`}
                            aria-expanded={isCoursesOpen}
                            aria-haspopup="menu"
                            onClick={(e) => {
                                e.stopPropagation();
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

                        {isCoursesOpen && createPortal(
                            <div
                                ref={coursePortalRef}
                                className={`nav-courses-menu menu-scroll-container ${courseMenuScroll.isScrollable ? 'has-scroll-hint' : ''}`}
                                role="menu"
                                style={{
                                    left: coursePosition?.left ?? 0,
                                    top: coursePosition?.top ?? 0,
                                    visibility: coursePosition ? 'visible' : 'hidden'
                                }}
                                onPointerDown={(e) => e.stopPropagation()}
                            >
                                {courseMenuScroll.isScrollable && (
                                    <MenuScrollHint canScrollDown={courseMenuScroll.canScrollDown} />
                                )}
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
                            </div>,
                            document.body
                        )}
                    </div>

                    <button
                        type="button"
                        className={`nav-tab-btn ${activeTab === 'notes' ? 'active' : ''}`}
                        onClick={() => setActiveTab('notes')}
                    >
                        <StickyNote size={14} />
                        <span>Notes</span>
                    </button>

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
                        aria-expanded={isNotificationsOpen}
                        onClick={() => {
                            setIsCoursesOpen(false);
                            setIsSettingsOpen(false);
                            if (typeof onToggleNotifications === 'function') {
                                onToggleNotifications();
                            }
                        }}
                        aria-label="Reminders and Namaz Alerts"
                    >
                        <Bell size={14} />
                        <span>Alerts &amp; Namaz</span>
                        <span className="basket-badge-count">{totalAlertsCount ?? 0}</span>
                    </button>

                    <div className="nav-dropdown-wrap" ref={settingsMenuRef}>
                        <button
                            ref={settingsTriggerRef}
                            type="button"
                            className={`nav-tab-btn ${activeTab === 'settings' || isSettingsOpen ? 'active' : ''}`}
                            aria-expanded={isSettingsOpen}
                            aria-haspopup="menu"
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsCoursesOpen(false);
                                setIsSettingsOpen((prev) => !prev);
                            }}
                        >
                            <Settings size={14} />
                            <span>Settings</span>
                            <ChevronDown
                                size={13}
                                className={`nav-chevron ${isSettingsOpen ? 'is-rotated' : ''}`}
                            />
                        </button>

                        {isSettingsOpen && createPortal(
                            <div
                                ref={settingsPortalRef}
                                className={`nav-settings-menu menu-scroll-container ${settingsMenuScroll.isScrollable ? 'has-scroll-hint' : ''}`}
                                role="menu"
                                style={{
                                    left: settingsPosition?.left ?? 0,
                                    top: settingsPosition?.top ?? 0,
                                    visibility: settingsPosition ? 'visible' : 'hidden'
                                }}
                                onPointerDown={(e) => e.stopPropagation()}
                            >
                                {settingsMenuScroll.isScrollable && (
                                    <MenuScrollHint canScrollDown={settingsMenuScroll.canScrollDown} />
                                )}
                                <div className="nav-courses-title">Workspace settings</div>
                                <button
                                    type="button"
                                    role="menuitem"
                                    className={`nav-menu-row is-primary ${activeTab === 'settings' ? 'is-selected' : ''}`}
                                    onClick={() => {
                                        setActiveTab('settings');
                                        setIsSettingsOpen(false);
                                    }}
                                >
                                    <SlidersHorizontal size={13} />
                                    <span>Open Settings</span>
                                </button>

                                {typeof onResetDashboardFilters === 'function' && (
                                    <>
                                        <div className="nav-menu-divider" />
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
                                    </>
                                )}

                                <div className="nav-menu-divider" />
                                <div className="nav-courses-title">Appearance</div>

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
                                <div className="nav-courses-title">Pages &amp; help</div>

                                <button
                                    type="button"
                                    role="menuitem"
                                    className={`nav-menu-row ${activeTab === 'guide' ? 'is-selected' : ''}`}
                                    onClick={() => {
                                        setIsSettingsOpen(false);
                                        setActiveTab('guide');
                                    }}
                                >
                                    <BookOpen size={13} />
                                    <span>Open User Guide</span>
                                </button>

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
                            </div>,
                            document.body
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