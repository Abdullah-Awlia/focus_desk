import React, { useState, useEffect, useRef } from 'react';
import {
    Sparkles,
    Send,
    X,
    Plus,
    Navigation,
    CheckCircle2,
    Trash2,
    Calendar,
    BookOpen,
    ChevronRight,
    Moon
} from 'lucide-react';
import './AIThemeBar.css';

const COURSE_OUTLINES = [
    'App. of Info. & Comm. Tech.',
    'Prog Fundamentals',
    'Applied Physics',
    'Functional English',
    'Pak Studies',
    'Islamic Studies'
];

export default function AIThemeBar({
    isOpen,
    setIsOpen,
    onAICommand,
    tasks = [],
    darkMode
}) {
    const [prompt, setPrompt] = useState('');
    const [activeAction, setActiveAction] = useState(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [activeSubmenu, setActiveSubmenu] = useState(null);
    const [aiResponse, setAiResponse] = useState('');
    const inputRef = useRef(null);
    const menuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setIsMenuOpen(false);
                setActiveSubmenu(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const handleGlobalKeyDown = (e) => {
            if (e.key === 'Escape' && isOpen) {
                setIsOpen(false);
                setIsMenuOpen(false);
                return;
            }

            const activeTag = document.activeElement?.tagName;
            const isTypingField = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';
            const modalOpen = Boolean(document.querySelector('.fullscreen-blur-overlay'));

            if (!isTypingField && !modalOpen && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
                e.preventDefault();
                setIsOpen(true);
                setPrompt(prev => prev + e.key);
                setTimeout(() => inputRef.current?.focus(), 10);
            }
        };

        window.addEventListener('keydown', handleGlobalKeyDown);
        return () => window.removeEventListener('keydown', handleGlobalKeyDown);
    }, [isOpen, setIsOpen]);

    useEffect(() => {
        if (isOpen && inputRef.current) {
            setTimeout(() => inputRef.current?.focus(), 40);
        }
    }, [isOpen]);

    const handleInputChange = (e) => {
        const val = e.target.value;
        const lower = val.toLowerCase().trim();

        if (!activeAction) {
            if (lower.startsWith('navigate') || lower.startsWith('go to')) {
                setActiveAction({ type: 'NAVIGATE', label: 'Navigate' });
                setPrompt(val.replace(/^(navigate|go\s+to)\s*/i, ''));
                return;
            } else if (lower.startsWith('create') || lower.startsWith('add')) {
                setActiveAction({ type: 'CREATE_TASK', label: 'Create Task' });
                setPrompt(val.replace(/^(create|add)\s*/i, ''));
                return;
            } else if (lower.startsWith('complete') || lower.startsWith('finish')) {
                setActiveAction({ type: 'COMPLETE_TASK', label: 'Complete Task' });
                setPrompt(val.replace(/^(complete|finish)\s*/i, ''));
                return;
            } else if (lower.startsWith('delete') || lower.startsWith('remove')) {
                setActiveAction({ type: 'DELETE_TASK', label: 'Delete Task' });
                setPrompt(val.replace(/^(delete|remove)\s*/i, ''));
                return;
            }
        }

        setPrompt(val);
    };

    const executeAction = (actionType, targetValue, extraData = {}) => {
        if (actionType === 'NAVIGATE') {
            onAICommand({ navigateTo: targetValue, ...extraData });
            setAiResponse(`Navigating to ${targetValue}...`);
        } else if (actionType === 'CREATE_TASK') {
            onAICommand({ newTask: { type: 'university', title: targetValue || 'New Assignment', ...extraData } });
            setAiResponse(`Created task: "${targetValue || 'New Assignment'}"`);
        } else if (actionType === 'COMPLETE_TASK') {
            onAICommand({ completeTaskQuery: targetValue });
            setAiResponse(`Completed: "${targetValue}"`);
        } else if (actionType === 'DELETE_TASK') {
            onAICommand({ deleteTaskQuery: targetValue });
            setAiResponse(`Deleted: "${targetValue}"`);
        } else if (actionType === 'SWITCH_THEME') {
            onAICommand({ darkMode: extraData.darkMode });
            setAiResponse('Theme updated.');
        }

        setTimeout(() => {
            setIsOpen(false);
            setActiveAction(null);
            setPrompt('');
            setAiResponse('');
        }, 600);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const actionType = activeAction ? activeAction.type : 'NAVIGATE';
        executeAction(actionType, prompt.trim());
    };

    if (!isOpen) return null;

    const filterQuery = prompt.toLowerCase();
    const filteredCourses = COURSE_OUTLINES.filter(c => c.toLowerCase().includes(filterQuery));

    return (
        <>
            <div className="ai-backdrop-dimmer" onClick={() => setIsOpen(false)} />

            <div className="ai-bottom-floating-bar" ref={menuRef}>
                <div className="ai-bar-header">
                    <div className="ai-bar-title-group">
                        <span className="ai-live-pulse"></span>
                        <Sparkles size={16} />
                        <span>FocusDesk AI Copilot</span>
                    </div>
                    <button type="button" className="ai-control-btn" onClick={() => setIsOpen(false)}>
                        <X size={13} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="ai-bar-form-container">
                    <button
                        type="button"
                        className="ai-plus-btn"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        title="Actions & Commands Menu"
                    >
                        <Plus size={16} />
                    </button>

                    {activeAction && (
                        <div className="ai-action-badge">
                            <span>{activeAction.label}</span>
                            <X size={12} onClick={() => { setActiveAction(null); setPrompt(''); }} />
                        </div>
                    )}

                    <input
                        ref={inputRef}
                        type="text"
                        value={prompt}
                        onChange={handleInputChange}
                        placeholder={activeAction ? `Type ${activeAction.label.toLowerCase()} target...` : "Type an action or click '+'..."}
                        className="ai-bar-input"
                    />

                    <button type="submit" className="ai-bar-send" disabled={!prompt.trim() && !activeAction}>
                        <Send size={14} />
                    </button>

                    {isMenuOpen && (
                        <div className="ai-dropdown-menu">
                            <button
                                type="button"
                                className="ai-dropdown-item"
                                onMouseEnter={() => setActiveSubmenu('navigate')}
                                onClick={() => { setActiveAction({ type: 'NAVIGATE', label: 'Navigate' }); setIsMenuOpen(false); }}
                            >
                                <span className="flex items-center gap-2"><Navigation size={14} /> Navigate to...</span>
                                <ChevronRight size={14} />
                            </button>

                            {activeSubmenu === 'navigate' && (
                                <div className="ai-submenu-container">
                                    <button type="button" className="ai-dropdown-item" onClick={() => executeAction('NAVIGATE', 'dashboard')}>
                                        <BookOpen size={13} /> Dashboard
                                    </button>
                                    <button type="button" className="ai-dropdown-item" onClick={() => executeAction('NAVIGATE', 'calendar')}>
                                        <Calendar size={13} /> Calendar
                                    </button>
                                    <button type="button" className="ai-dropdown-item" onClick={() => executeAction('NAVIGATE', 'timetable')}>
                                        <Navigation size={13} /> Timetable
                                    </button>
                                </div>
                            )}

                            <button
                                type="button"
                                className="ai-dropdown-item"
                                onMouseEnter={() => setActiveSubmenu('tasks')}
                                onClick={() => { setActiveAction({ type: 'CREATE_TASK', label: 'Create Task' }); setIsMenuOpen(false); }}
                            >
                                <span className="flex items-center gap-2"><CheckCircle2 size={14} /> Task Actions</span>
                                <ChevronRight size={14} />
                            </button>

                            {activeSubmenu === 'tasks' && (
                                <div className="ai-submenu-container">
                                    <button type="button" className="ai-dropdown-item" onClick={() => { setActiveAction({ type: 'CREATE_TASK', label: 'Create Task' }); setIsMenuOpen(false); }}>
                                        <Plus size={13} /> Create New Task
                                    </button>
                                    <button type="button" className="ai-dropdown-item" onClick={() => { setActiveAction({ type: 'COMPLETE_TASK', label: 'Complete Task' }); setIsMenuOpen(false); }}>
                                        <CheckCircle2 size={13} /> Complete Task
                                    </button>
                                    <button type="button" className="ai-dropdown-item" onClick={() => { setActiveAction({ type: 'DELETE_TASK', label: 'Delete Task' }); setIsMenuOpen(false); }}>
                                        <Trash2 size={13} /> Delete Task
                                    </button>
                                </div>
                            )}

                            <button
                                type="button"
                                className="ai-dropdown-item"
                                onClick={() => executeAction('SWITCH_THEME', '', { darkMode: !darkMode })}
                            >
                                <span className="flex items-center gap-2"><Moon size={14} /> Toggle Dark/Light Theme</span>
                            </button>
                        </div>
                    )}
                </form>

                {activeAction?.type === 'NAVIGATE' && (
                    <div className="ai-suggestions-row">
                        <span className="ai-suggestions-label">Pages & Courses:</span>
                        {filteredCourses.slice(0, 4).map((course, idx) => (
                            <button
                                key={idx}
                                type="button"
                                className="ai-suggestion-pill"
                                onClick={() => executeAction('NAVIGATE', 'courses', { courseName: course })}
                            >
                                <BookOpen size={12} />
                                <span>{course}</span>
                            </button>
                        ))}
                    </div>
                )}

                {aiResponse && (
                    <div className="ai-feedback-banner">
                        <Sparkles size={14} />
                        <span>{aiResponse}</span>
                    </div>
                )}
            </div>
        </>
    );
}