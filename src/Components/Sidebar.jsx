import React, { useState, useEffect } from 'react';
import {
    Moon,
    Sun,
    Calendar,
    CheckSquare,
    Filter,
    ArrowRightLeft,
    Layers,
    Cpu,
    Code,
    Atom,
    BookText,
    Landmark,
    Info,
    Compass,
    ChevronDown,
    PanelLeftClose,
    PanelLeftOpen,
    BookOpen,
    Keyboard
} from 'lucide-react';
import './Sidebar.css';

const SIDEBAR_COLLAPSED_STORAGE_KEY = 'focusdesk_sidebar_collapsed';

const readInitialSidebarCollapsed = () => {
    try {
        return localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === 'true';
    } catch {
        return false;
    }
};

const coursesList = [
    { name: 'App. of Info. & Comm. Tech.', icon: Cpu },
    { name: 'Prog Fundamentals', icon: Code },
    { name: 'Applied Physics', icon: Atom },
    { name: 'Functional English', icon: BookText },
    { name: 'Pak Studies', icon: Landmark },
    { name: 'Islamic Studies', icon: Compass }
];

const guideItems = [
    {
        icon: Layers,
        title: 'Side-by-Side Work',
        text: 'Academic tasks sit on one side while Routine, Book, and Home items sit alongside them.'
    },
    {
        icon: Filter,
        title: 'Quick Filtering',
        text: 'Filter academic tasks by subject, type, priority, or due date in one click.'
    },
    {
        icon: ArrowRightLeft,
        title: 'Done Basket',
        text: 'Drag a task to Done or open its menu to complete, edit, duplicate, or delete.'
    },
    {
        icon: Calendar,
        title: 'Calendar Day View',
        text: 'Pick any date on the calendar to review or add items for that day.'
    },
    {
        icon: CheckSquare,
        title: 'Routine, Book & Home',
        text: 'Track daily habits, reading, and home tasks in the side panel.'
    }
];

const shortcutItems = [
    { keys: 'Alt + 1', label: 'Dashboard' },
    { keys: 'Alt + 2', label: 'Timetable' },
    { keys: 'Alt + 3', label: 'Calendar' },
    { keys: 'Alt + 4', label: 'Courses' },
    { keys: 'Alt + 0', label: 'About' },
    { keys: 'Alt + C', label: 'New Task' },
    { keys: 'Alt + R', label: 'New Routine' },
    { keys: 'Alt + D', label: 'Toggle Side Panel' },
    { keys: 'Alt + B', label: 'Done Basket' },
    { keys: 'Alt + S', label: 'Toggle Sidebar' },
    { keys: 'Alt + T', label: 'Toggle Theme' },
    { keys: 'Ctrl + K', label: 'Command' },
    { keys: 'Esc', label: 'Close Menu' }
];

export default function Sidebar({
    activeTab,
    selectedCourse,
    darkMode,
    setDarkMode,
    onSelectCourse,
    onOpenAbout,
    isCollapsed: controlledCollapsed,
    setIsCollapsed: setControlledCollapsed
}) {
    const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState(readInitialSidebarCollapsed);
    const [isGuideOpen, setIsGuideOpen] = useState(false);
    const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);

    const isControlled = typeof controlledCollapsed === 'boolean' && typeof setControlledCollapsed === 'function';
    const isCollapsed = isControlled ? controlledCollapsed : uncontrolledCollapsed;
    const setIsCollapsed = isControlled ? setControlledCollapsed : setUncontrolledCollapsed;

    useEffect(() => {
        if (isControlled) return;
        try {
            localStorage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, String(uncontrolledCollapsed));
        } catch {
            // ignore
        }
    }, [isControlled, uncontrolledCollapsed]);

    useEffect(() => {
        const handleSidebarToggleShortcut = (e) => {
            const tag = e.target?.tagName?.toLowerCase();
            if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) {
                return;
            }
            if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 's') {
                e.preventDefault();
                setIsCollapsed((prev) => {
                    const next = !prev;
                    if (next) {
                        setIsGuideOpen(false);
                        setIsShortcutsOpen(false);
                    }
                    return next;
                });
            }
        };

        window.addEventListener('keydown', handleSidebarToggleShortcut);
        return () => window.removeEventListener('keydown', handleSidebarToggleShortcut);
    }, [setIsCollapsed]);

    return (
        <aside
            className={`gemini-sidebar ${isCollapsed ? 'is-collapsed' : ''}`}
            data-sidebar-collapsed={isCollapsed ? 'true' : 'false'}
        >
            <div className="sidebar-header">
                {!isCollapsed && (
                    <span className="sidebar-section-title" style={{ marginBottom: 0, padding: 0 }}>
                        Workspace
                    </span>
                )}

                <button
                    type="button"
                    className="sidebar-collapse-btn"
                    aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                    onClick={() => {
                        setIsCollapsed((prev) => {
                            const next = !prev;
                            if (next) {
                                setIsGuideOpen(false);
                                setIsShortcutsOpen(false);
                            }
                            return next;
                        });
                    }}
                >
                    {isCollapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
                </button>
            </div>

            <div className="sidebar-content">
                <div>
                    {!isCollapsed && <div className="sidebar-section-title">Courses (6)</div>}
                    <div className="sidebar-courses-list">
                        {coursesList.map((courseItem) => {
                            const isActive = activeTab === 'courses' && selectedCourse === courseItem.name;
                            const IconComponent = courseItem.icon;
                            return (
                                <button
                                    key={courseItem.name}
                                    type="button"
                                    className={`sidebar-course-item ${isActive ? 'active' : ''}`}
                                    onClick={() => onSelectCourse && onSelectCourse(courseItem.name)}
                                    data-tooltip={isCollapsed ? courseItem.name : undefined}
                                    data-tooltip-pos="right"
                                    aria-label={courseItem.name}
                                >
                                    <IconComponent size={14} />
                                    {!isCollapsed && <span className="sidebar-label-text" aria-hidden={isCollapsed}>
                                        {courseItem.name}
                                    </span>}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div>
                    {!isCollapsed ? (
                        <>
                            <button
                                type="button"
                                className={`sidebar-dropdown-trigger ${isGuideOpen ? 'open' : ''}`}
                                onClick={() => setIsGuideOpen((prev) => !prev)}
                                aria-expanded={isGuideOpen}
                            >
                                <span className="sidebar-dropdown-label">
                                    <BookOpen size={13} />
                                    <span>Guide</span>
                                </span>
                                <ChevronDown size={14} className="sidebar-dropdown-chevron" />
                            </button>

                            <div className={`sidebar-guide-collapse ${isGuideOpen ? 'is-open' : ''}`}>
                                <div className="sidebar-guide-collapse-inner">
                                    <div className="sidebar-guide-box">
                                        {guideItems.map((item) => {
                                            const GuideIcon = item.icon;
                                            return (
                                                <div key={item.title} className="guide-step">
                                                    <GuideIcon size={13} />
                                                    <div>
                                                        <strong>{item.title}:</strong> {item.text}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        <button
                            type="button"
                            className={`sidebar-course-item ${isGuideOpen ? 'active' : ''}`}
                            onClick={() => {
                                setIsCollapsed(false);
                                setIsGuideOpen(true);
                            }}
                            data-tooltip="Guide"
                            data-tooltip-pos="right"
                            aria-label="Guide"
                        >
                            <BookOpen size={14} />
                        </button>
                    )}
                </div>

                <div>
                    {!isCollapsed ? (
                        <>
                            <button
                                type="button"
                                className={`sidebar-dropdown-trigger ${isShortcutsOpen ? 'open' : ''}`}
                                onClick={() => setIsShortcutsOpen((prev) => !prev)}
                                aria-expanded={isShortcutsOpen}
                            >
                                <span className="sidebar-dropdown-label">
                                    <Keyboard size={13} />
                                    <span>Shortcuts</span>
                                </span>
                                <ChevronDown size={14} className="sidebar-dropdown-chevron" />
                            </button>

                            <div className={`sidebar-guide-collapse ${isShortcutsOpen ? 'is-open' : ''}`}>
                                <div className="sidebar-guide-collapse-inner">
                                    <div className="sidebar-guide-box sidebar-shortcuts-box">
                                        {shortcutItems.map((sc) => (
                                            <div key={sc.keys} className="shortcut-guide-row">
                                                <span className="shortcut-guide-label">{sc.label}</span>
                                                <kbd className="shortcut-kbd">{sc.keys}</kbd>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        <button
                            type="button"
                            className={`sidebar-course-item ${isShortcutsOpen ? 'active' : ''}`}
                            onClick={() => {
                                setIsCollapsed(false);
                                setIsShortcutsOpen(true);
                            }}
                            data-tooltip="Shortcuts"
                            data-tooltip-pos="right"
                            aria-label="Shortcuts"
                        >
                            <Keyboard size={14} />
                        </button>
                    )}
                </div>
            </div>

            <div className="sidebar-footer">
                <div className="sidebar-about-wrap">
                    <button
                        type="button"
                        className={`sidebar-course-item ${activeTab === 'landing' ? 'active' : ''}`}
                        onClick={onOpenAbout}
                        data-tooltip={isCollapsed ? 'About (Alt + 0)' : undefined}
                        data-tooltip-pos="right"
                        aria-label="About"
                    >
                        <Info size={14} />
                        {!isCollapsed && <span className="sidebar-label-text">About</span>}
                    </button>
                </div>

                <button
                    type="button"
                    className="dark-mode-toggle"
                    onClick={() => setDarkMode(!darkMode)}
                    data-tooltip={isCollapsed ? (darkMode ? 'Light (Alt + T)' : 'Dark (Alt + T)') : undefined}
                    data-tooltip-pos="right"
                    aria-label={darkMode ? 'Light' : 'Dark'}
                >
                    {darkMode ? <Sun size={15} /> : <Moon size={15} />}
                    {!isCollapsed && <span className="sidebar-label-text">{darkMode ? 'Light' : 'Dark'}</span>}
                </button>
            </div>
        </aside>
    );
}