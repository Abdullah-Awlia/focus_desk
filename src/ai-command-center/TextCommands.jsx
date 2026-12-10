// src/ai-command-center/TextCommands.jsx
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
    Sparkles,
    CornerDownLeft,
    X,
    CheckCircle2,
    AlertCircle,
    Calendar,
    Tag,
    Compass,
    Layers,
    HelpCircle,
} from 'lucide-react';
import { analyzeCommand, matchTasksByQuery } from './nlpEngine';
import './TextCommand.css';

const HISTORY_STORAGE_KEY = 'focusdesk_text_commands_history_v1';

export default function TextCommands({
    isOpen: controlledOpen,
    onOpenChange,
    tasks = [],
    setTasks,
    activeTab = 'dashboard',
    setActiveTab,
    darkMode = false,
    setDarkMode,
    setDateFilter,
}) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

    const setOpen = useCallback(
        (next) => {
            const resolved = typeof next === 'function' ? next(isOpen) : next;
            if (onOpenChange) onOpenChange(resolved);
            else setInternalOpen(resolved);
        },
        [isOpen, onOpenChange]
    );

    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [feedback, setFeedback] = useState(null);
    const [showSyntaxHelp, setShowSyntaxHelp] = useState(false);
    const [history, setHistory] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY)) || [];
        } catch {
            return [];
        }
    });
    const [historyCursor, setHistoryCursor] = useState(-1);

    const inputRef = useRef(null);

    // Run NLP engine live on every keystroke
    const analysis = useMemo(
        () => analyzeCommand(query, { tasks, activeTab, darkMode }),
        [query, tasks, activeTab, darkMode]
    );

    useEffect(() => {
        setSelectedIndex(0);
    }, [query]);

    useEffect(() => {
        if (isOpen) {
            const timer = setTimeout(() => inputRef.current?.focus(), 15);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    // Global keyboard listener: Ctrl/Cmd+K, Esc, and instant key-to-type activation
    useEffect(() => {
        const handleGlobalKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setOpen((prev) => !prev);
                return;
            }

            if (e.key === 'Escape' && isOpen) {
                e.preventDefault();
                setOpen(false);
                return;
            }

            // Skip if user is already typing inside another input, textarea, select, or modal
            const activeEl = document.activeElement;
            const tag = activeEl?.tagName;
            const isEditable =
                ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || activeEl?.isContentEditable;
            const hasBlockingModal = Boolean(
                document.querySelector('[role="dialog"], .fullscreen-blur-overlay')
            );

            if (
                !isOpen &&
                !isEditable &&
                !hasBlockingModal &&
                e.key.length === 1 &&
                !e.ctrlKey &&
                !e.metaKey &&
                !e.altKey
            ) {
                e.preventDefault();
                setOpen(true);
                setQuery(e.key);
                setFeedback(null);
            }
        };

        window.addEventListener('keydown', handleGlobalKeyDown);
        return () => window.removeEventListener('keydown', handleGlobalKeyDown);
    }, [isOpen, setOpen]);

    const recordHistory = useCallback((cmd) => {
        const clean = cmd.trim();
        if (!clean) return;
        setHistory((prev) => {
            const next = [clean, ...prev.filter((item) => item !== clean)].slice(0, 25);
            try {
                localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
            } catch {
                // Ignore storage quota issues
            }
            return next;
        });
        setHistoryCursor(-1);
    }, []);

    // Execute parsed intent against FocusDesk state
    const executeCommand = useCallback(
        (rawText) => {
            const trimmed = (rawText || '').trim();
            if (!trimmed) return;

            const parsed = analyzeCommand(trimmed, { tasks, activeTab, darkMode });
            const { intent, entities } = parsed;

            // 1. Navigate
            if (intent === 'NAVIGATE') {
                if (!entities.navTab) {
                    setFeedback({ type: 'error', text: 'Specify a valid view (Dashboard, Timetable, Calendar, Outlines, Tasks).' });
                    return;
                }
                setActiveTab?.(entities.navTab);
                recordHistory(trimmed);
                setFeedback({ type: 'success', text: `Switched to ${entities.navLabel}.` });
                setQuery('');
                return;
            }

            // 2. Theme
            if (intent === 'SET_THEME') {
                if (entities.darkMode === null) {
                    setFeedback({ type: 'error', text: 'Specify "theme dark" or "theme light".' });
                    return;
                }
                setDarkMode?.(entities.darkMode);
                recordHistory(trimmed);
                setFeedback({
                    type: 'success',
                    text: `Activated ${entities.darkMode ? 'Dark' : 'Light'} mode.`,
                });
                setQuery('');
                return;
            }

            // 3. Filter tasks by time horizon
            if (intent === 'FILTER_TASKS') {
                if (!entities.temporal) {
                    setFeedback({
                        type: 'error',
                        text: 'Specify a filter window (today, next day, next 2 days, next 3 days, next week, all tasks).',
                    });
                    return;
                }
                setDateFilter?.(entities.temporal);
                recordHistory(trimmed);
                setFeedback({
                    type: 'success',
                    text:
                        entities.temporal.days === null
                            ? 'Cleared date filter (showing all tasks).'
                            : `Filtered tasks for ${entities.temporal.label}.`,
                });
                setQuery('');
                return;
            }

            // 4. Complete task
            if (intent === 'COMPLETE_TASK') {
                const matches = matchTasksByQuery(entities.targetQuery, tasks);
                const target = matches[0];
                if (!target) {
                    setFeedback({ type: 'error', text: `No task found matching "${entities.targetQuery}".` });
                    return;
                }
                setTasks?.((prev) =>
                    prev.map((t) => (t.id === target.id ? { ...t, completed: true } : t))
                );
                recordHistory(trimmed);
                setFeedback({ type: 'success', text: `Completed "${target.title}".` });
                setQuery('');
                return;
            }

            // 5. Delete task
            if (intent === 'DELETE_TASK') {
                const matches = matchTasksByQuery(entities.targetQuery, tasks);
                const target = matches[0];
                if (!target) {
                    setFeedback({ type: 'error', text: `No task found matching "${entities.targetQuery}".` });
                    return;
                }
                setTasks?.((prev) => prev.filter((t) => t.id !== target.id));
                recordHistory(trimmed);
                setFeedback({ type: 'success', text: `Deleted "${target.title}".` });
                setQuery('');
                return;
            }

            // 6. Edit / Update task
            if (intent === 'UPDATE_TASK') {
                const matches = matchTasksByQuery(entities.targetQuery, tasks);
                const target = matches[0];
                if (!target) {
                    setFeedback({ type: 'error', text: `No task found matching "${entities.targetQuery}" to edit.` });
                    return;
                }
                if (!entities.newTitle && !entities.temporal) {
                    setFeedback({
                        type: 'error',
                        text: 'Add "to <new title>" or "due <date>" (e.g. "edit PF lab due next 3 days").',
                    });
                    return;
                }
                setTasks?.((prev) =>
                    prev.map((t) => {
                        if (t.id !== target.id) return t;
                        return {
                            ...t,
                            title: entities.newTitle || t.title,
                            dueDays: entities.temporal ? entities.temporal.days : t.dueDays,
                            dueLabel: entities.temporal ? entities.temporal.label : t.dueLabel,
                            date: entities.temporal ? entities.temporal.formattedDate : t.date,
                        };
                    })
                );
                recordHistory(trimmed);
                setFeedback({ type: 'success', text: `Updated "${entities.newTitle || target.title}".` });
                setQuery('');
                return;
            }

            // 7. Create task (University or Daily Routine)
            const dueInfo = entities.temporal || {
                days: 1,
                label: 'next day',
                formattedDate: new Date(Date.now() + 86400000).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                }),
            };

            const newTask = {
                id: `fd_${Date.now()}`,
                title: entities.cleanTitle || 'Untitled Task',
                subject: entities.subject,
                badge: entities.badge,
                category: entities.category,
                completed: false,
                dueDays: dueInfo.days,
                dueLabel: dueInfo.label,
                date: dueInfo.formattedDate,
                subtasks: [],
            };

            setTasks?.((prev) => [newTask, ...prev]);
            recordHistory(trimmed);
            setFeedback({
                type: 'success',
                text: `Added ${newTask.category} task "${newTask.title}" (${newTask.dueLabel}).`,
            });
            setQuery('');
        },
        [tasks, activeTab, darkMode, setActiveTab, setDarkMode, setDateFilter, setTasks, recordHistory]
    );

    // Input keyboard controls: Tab autocomplete, Arrow navigation, History recall, Enter submit
    const handleInputKeyDown = (e) => {
        const suggestions = analysis.suggestions || [];

        if (e.key === 'Tab') {
            e.preventDefault();
            if (analysis.ghostText && analysis.ghostText.toLowerCase() !== query.toLowerCase()) {
                setQuery(analysis.ghostText);
                return;
            }
            if (suggestions[selectedIndex]) {
                setQuery(suggestions[selectedIndex].command);
            }
            return;
        }

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (suggestions.length > 0) {
                setSelectedIndex((prev) => (prev + 1) % suggestions.length);
            } else if (historyCursor > 0) {
                const nextIdx = historyCursor - 1;
                setHistoryCursor(nextIdx);
                setQuery(history[nextIdx]);
            } else if (historyCursor === 0) {
                setHistoryCursor(-1);
                setQuery('');
            }
            return;
        }

        if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (!query.trim() && history.length > 0) {
                const nextIdx = Math.min(history.length - 1, historyCursor + 1);
                setHistoryCursor(nextIdx);
                setQuery(history[nextIdx]);
            } else if (suggestions.length > 0) {
                setSelectedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
            }
            return;
        }

        if (e.key === 'Enter') {
            e.preventDefault();
            executeCommand(query);
        }
    };

    if (!isOpen) return null;

    const ghostRemainder =
        analysis.ghostText &&
            analysis.ghostText.toLowerCase().startsWith(query.toLowerCase()) &&
            query.length > 0
            ? analysis.ghostText.slice(query.length)
            : '';

    return (
        <div
            className="fixed inset-0 z-[99999999999999999] flex items-start justify-center bg-slate-950/55 backdrop-blur-sm pt-[12vh] px-4 transition-opacity duration-200"
            onClick={() => setOpen(false)}
        >
            <div
                className={`w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden transition-all ${darkMode
                    ? 'bg-slate-900/95 border-indigo-500/40 text-slate-100 shadow-indigo-950/50'
                    : 'bg-white/95 border-indigo-200 text-slate-900 shadow-slate-900/15'
                    }`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div
                    className={`flex items-center justify-between px-4 py-2.5 border-b text-xs ${darkMode ? 'border-slate-800 bg-slate-900' : 'border-slate-100 bg-slate-50/80'
                        }`}
                >
                    <div className="flex items-center gap-2 font-medium">
                        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                        <span>FocusDesk TextCommands</span>
                        <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide ${darkMode ? 'bg-indigo-500/20 text-indigo-300' : 'bg-indigo-50 text-indigo-600'
                                }`}
                        >
                            {analysis.intent.replace('_', ' ')}
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setShowSyntaxHelp((prev) => !prev)}
                            className={`flex items-center gap-1 px-2 py-1 rounded-md transition ${darkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-200/70 text-slate-600'
                                }`}
                        >
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span>{showSyntaxHelp ? 'Hide Guide' : 'Guide'}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className={`p-1 rounded-md transition ${darkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-200/70 text-slate-500'
                                }`}
                            aria-label="Close command bar"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Optional Syntax Guide */}
                {showSyntaxHelp && (
                    <div
                        className={`px-4 py-3 text-xs border-b space-y-1.5 ${darkMode
                            ? 'bg-slate-800/60 border-slate-800 text-slate-300'
                            : 'bg-indigo-50/50 border-indigo-100 text-slate-700'
                            }`}
                    >
                        <div className="font-semibold text-indigo-500">Command Grammar & Examples</div>
                        <div>• <strong>Create:</strong> <code>create PF assignment due tomorrow</code> or <code>add workout daily</code></div>
                        <div>• <strong>Edit / Complete / Delete:</strong> <code>edit PF assignment due next 3 days</code>, <code>complete PF</code></div>
                        <div>• <strong>Filter & Navigate:</strong> <code>filter next 3 days</code>, <code>go to timetable</code>, <code>theme dark</code></div>
                    </div>
                )}

                {/* Main Input with Inline Tab-Autocomplete Ghost Layer */}
                <div className="relative flex items-center px-4 py-3.5">
                    <div className="relative flex-1 font-medium text-sm">
                        {/* Ghost text mirror */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 flex items-center whitespace-pre overflow-hidden"
                        >
                            <span className="invisible">{query}</span>
                            {ghostRemainder && (
                                <span className={darkMode ? 'text-slate-500' : 'text-slate-400'}>
                                    {ghostRemainder}
                                    <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded border border-current opacity-70">
                                        Tab
                                    </span>
                                </span>
                            )}
                        </div>

                        <input
                            ref={inputRef}
                            type="text"
                            value={query}
                            onChange={(e) => {
                                setQuery(e.target.value);
                                setHistoryCursor(-1);
                                if (feedback) setFeedback(null);
                            }}
                            onKeyDown={handleInputKeyDown}
                            placeholder={analysis.placeholder}
                            className="w-full bg-transparent outline-none relative z-10"
                            autoComplete="off"
                            spellCheck="false"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={() => executeCommand(query)}
                        disabled={!query.trim()}
                        className="ml-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-40 transition"
                    >
                        <span>Run</span>
                        <CornerDownLeft className="w-3.5 h-3.5" />
                    </button>
                </div>

                {/* Live NLP Extracted Entity Pills */}
                {query.trim() && (
                    <div
                        className={`flex flex-wrap items-center gap-2 px-4 py-2 border-t text-[11px] ${darkMode ? 'border-slate-800 bg-slate-950/40' : 'border-slate-100 bg-slate-50/60'
                            }`}
                    >
                        {analysis.intent === 'CREATE_TASK' && (
                            <>
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 font-medium">
                                    <Layers className="w-3 h-3" />
                                    {analysis.entities.category === 'routine' ? 'Daily Routine' : analysis.entities.subject}
                                </span>
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-medium">
                                    <Tag className="w-3 h-3" />
                                    {analysis.entities.badge}
                                </span>
                            </>
                        )}

                        {analysis.entities.temporal && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 font-medium">
                                <Calendar className="w-3 h-3" />
                                {analysis.entities.temporal.label}
                            </span>
                        )}

                        {analysis.entities.navLabel && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-400 font-medium">
                                <Compass className="w-3 h-3" />
                                {analysis.entities.navLabel}
                            </span>
                        )}
                    </div>
                )}

                {/* Execution Feedback Banner */}
                {feedback && (
                    <div
                        className={`flex items-center gap-2 px-4 py-2.5 text-xs border-t ${feedback.type === 'success'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            }`}
                    >
                        {feedback.type === 'success' ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                        ) : (
                            <AlertCircle className="w-4 h-4 shrink-0" />
                        )}
                        <span>{feedback.text}</span>
                    </div>
                )}

                {/* Live Suggestions Matrix */}
                {analysis.suggestions.length > 0 && (
                    <div
                        className={`p-2 border-t max-h-60 overflow-y-auto ${darkMode ? 'border-slate-800' : 'border-slate-100'
                            }`}
                    >
                        {analysis.suggestions.map((item, idx) => {
                            const isSelected = idx === selectedIndex;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onMouseEnter={() => setSelectedIndex(idx)}
                                    onClick={() => {
                                        if (item.command.endsWith(' ')) {
                                            setQuery(item.command);
                                            inputRef.current?.focus();
                                        } else {
                                            executeCommand(item.command);
                                        }
                                    }}
                                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-xs transition ${isSelected
                                        ? darkMode
                                            ? 'bg-indigo-600/25 text-indigo-200'
                                            : 'bg-indigo-50 text-indigo-900'
                                        : darkMode
                                            ? 'text-slate-300 hover:bg-slate-800/70'
                                            : 'text-slate-700 hover:bg-slate-100/80'
                                        }`}
                                >
                                    <span className="font-medium truncate">{item.label}</span>
                                    <span
                                        className={`ml-3 text-[10px] shrink-0 ${darkMode ? 'text-slate-400' : 'text-slate-500'
                                            }`}
                                    >
                                        {item.meta}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Footer Shortcut Legend */}
                <div
                    className={`flex items-center justify-between px-4 py-2 border-t text-[11px] ${darkMode
                        ? 'border-slate-800 bg-slate-950/60 text-slate-400'
                        : 'border-slate-100 bg-slate-50 text-slate-500'
                        }`}
                >
                    <span>Type anywhere to command FocusDesk</span>
                    <div className="flex items-center gap-3">
                        <span><kbd className="font-mono">Tab</kbd> Complete</span>
                        <span><kbd className="font-mono">↑↓</kbd> Navigate / History</span>
                        <span><kbd className="font-mono">Enter</kbd> Execute</span>
                        <span><kbd className="font-mono">Esc</kbd> Close</span>
                    </div>
                </div>
            </div>
        </div>
    );
}