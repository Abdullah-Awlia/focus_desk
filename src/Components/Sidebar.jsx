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

const coursesList = [
    { name: "App. of Info. & Comm. Tech.", icon: Cpu },
    { name: "Prog Fundamentals", icon: Code },
    { name: "Applied Physics", icon: Atom },
    { name: "Functional English", icon: BookText },
    { name: "Pak Studies", icon: Landmark },
    { name: "Islamic Studies", icon: Compass }
];

const guideItems = [
    {
        icon: Layers,
        title: 'Add & Card Menu',
        text: 'Type in the top bar and press Enter to add tasks; open a card’s 3-dot menu to edit, duplicate, or complete it.'
    },
    {
        icon: Filter,
        title: 'Smart Filters',
        text: 'Filter by subject, task nature, or date range and configure custom tags anytime.'
    },
    {
        icon: ArrowRightLeft,
        title: 'Drag & Drop Archive',
        text: 'Drag a university task card into the Done Basket drawer to mark it finished.'
    },
    {
        icon: Calendar,
        title: 'Calendar Split View',
        text: 'Click any date in the Calendar tab to inspect and manage tasks scheduled for that day.'
    },
    {
        icon: CheckSquare,
        title: 'Daily Routine',
        text: 'Track daily habits and routine tasks in the right panel alongside university tasks.'
    }
];

const shortcutItems = [
    { keys: 'Alt + 1', label: 'Dashboard Page' },
    { keys: 'Alt + 2', label: 'Timetable Page' },
    { keys: 'Alt + 3', label: 'Calendar Page' },
    { keys: 'Alt + 4', label: 'Course Outlines' },
    { keys: 'Alt + 0', label: 'About / Landing' },
    { keys: 'Alt + C', label: 'New Uni Task' },
    { keys: 'Alt + R', label: 'New Daily Routine' },
    { keys: 'Alt + B', label: 'Toggle Done Basket' },
    { keys: 'Alt + S', label: 'Collapse Sidebar' },
    { keys: 'Alt + T', label: 'Toggle Theme' },
    { keys: 'Ctrl + K', label: 'AI Command CLI' },
    { keys: 'Esc', label: 'Close Modal / Drawer' }
];

export default function Sidebar({
    activeTab,
    selectedCourse,
    darkMode,
    setDarkMode,
    onSelectCourse,
    onOpenAbout
}) {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isGuideOpen, setIsGuideOpen] = useState(false);
    const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);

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
    }, []);

    return (
        <aside
            className={`gemini-sidebar ${isCollapsed ? 'is-collapsed' : ''}`}
            data-sidebar-collapsed={isCollapsed ? 'true' : 'false'}
        >
            {/* Brand Logo & Collapse Toggle */}
            <div className="sidebar-header">
                {!isCollapsed && (
                    <div className="sidebar-logo">
                        <span className="sidebar-logo-badge">FD</span>
                        <span className="sidebar-logo-title">FocusDesk</span>
                    </div>
                )}

                <button
                    type="button"
                    className="sidebar-collapse-btn"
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
                {/* 6 Course Outlines */}
                <div>
                    <div className="sidebar-section-title">Course Outlines (6)</div>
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
                                    <span className="sidebar-label-text">{courseItem.name}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Dropdown Interactive Guide */}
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
                                    <span>Interactive Guide</span>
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
                            data-tooltip="Interactive Guide"
                            data-tooltip-pos="right"
                            aria-label="Interactive Guide"
                        >
                            <BookOpen size={14} />
                        </button>
                    )}
                </div>

                {/* Keyboard Shortcuts Guide */}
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
                                    <span>Keyboard Shortcuts</span>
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
                            data-tooltip="Keyboard Shortcuts"
                            data-tooltip-pos="right"
                            aria-label="Keyboard Shortcuts"
                        >
                            <Keyboard size={14} />
                        </button>
                    )}
                </div>
            </div>

            {/* Bottom About & Dark Mode Controls */}
            <div className="sidebar-footer">
                <div className="sidebar-about-wrap">
                    <button
                        type="button"
                        className={`sidebar-course-item ${activeTab === 'landing' ? 'active' : ''}`}
                        onClick={onOpenAbout}
                        data-tooltip={isCollapsed ? 'About the App (Alt + 0)' : undefined}
                        data-tooltip-pos="right"
                        aria-label="About the App"
                    >
                        <Info size={14} />
                        <span className="sidebar-label-text">About the App</span>
                    </button>
                </div>

                <button
                    type="button"
                    className="dark-mode-toggle"
                    onClick={() => setDarkMode(!darkMode)}
                    data-tooltip={isCollapsed ? (darkMode ? 'Light Mode (Alt + T)' : 'Dark Mode (Alt + T)') : undefined}
                    data-tooltip-pos="right"
                    aria-label={darkMode ? 'Light Mode' : 'Dark Mode'}
                >
                    {darkMode ? <Sun size={15} /> : <Moon size={15} />}
                    <span className="sidebar-label-text">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
                </button>
            </div>
        </aside>
    );
}