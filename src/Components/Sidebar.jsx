import React from 'react';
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
    Compass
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

export default function Sidebar({
    activeTab,
    selectedCourse,
    darkMode,
    setDarkMode,
    onSelectCourse,
    onOpenAbout
}) {
    return (
        <aside className="gemini-sidebar">
            {/* Brand Logo */}
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <span className="sidebar-logo-badge">FD</span>
                    <span className="sidebar-logo-title">FocusDesk</span>
                </div>
            </div>

            <div className="sidebar-content">
                {/* 6 Course Outlines with Nice Icons */}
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
                                    style={
                                        isActive
                                            ? {
                                                background: 'var(--bg-card)',
                                                color: 'var(--text-heading)',
                                                borderColor: 'var(--border-color)',
                                                boxShadow: 'var(--shadow-sm)'
                                            }
                                            : undefined
                                    }
                                >
                                    <IconComponent size={14} />
                                    <span>{courseItem.name}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Comprehensive Interactive Guide */}
                <div>
                    <div className="sidebar-section-title">Interactive Guide</div>
                    <div className="sidebar-guide-box">
                        <div className="guide-step">
                            <Layers size={13} />
                            <div><strong>University Tasks & Cards:</strong> Hover over any task card to reveal quick-action edit, complete, and delete buttons.</div>
                        </div>
                        <div className="guide-step">
                            <Calendar size={13} />
                            <div><strong>Calendar Hub:</strong> Click any day cell in the Calendar view to open a split-view day manager and schedule tasks instantly.</div>
                        </div>
                        <div className="guide-step">
                            <Filter size={13} />
                            <div><strong>Dual Filters:</strong> Use the Nature and Subject toolbar filters on the Dashboard to instantly isolate specific academic tasks.</div>
                        </div>
                        <div className="guide-step">
                            <ArrowRightLeft size={13} />
                            <div><strong>Done Basket:</strong> Drag and drop any active task card directly into the Done Basket drawer to archive completed work.</div>
                        </div>
                        <div className="guide-step">
                            <CheckSquare size={13} />
                            <div><strong>Daily Routine Tasks:</strong> Manage daily routine lists alongside your university workload right from the left panel.</div>
                        </div>
                    </div>
                </div>

            </div>

            {/* Bottom Dark Mode Toggle */}
            <div className="sidebar-footer">
                {/* About the App Navigation Section */}
                <div style={{ marginBottom: '8px' }}>

                    <button
                        type="button"
                        className={`sidebar-course-item ${activeTab === 'landing' ? 'active' : ''}`}
                        onClick={onOpenAbout}
                        style={{ width: '100%', marginTop: '4px' }}
                    >
                        <Info size={14} />
                        <span>About the App</span>
                    </button>
                </div>
                <button
                    type="button"
                    className="dark-mode-toggle"
                    onClick={() => setDarkMode(!darkMode)}
                >
                    {darkMode ? <Sun size={15} /> : <Moon size={15} />}
                    <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
                </button>
            </div>
        </aside>
    );
}