import React, { useState, useEffect, useRef } from 'react';
import { Terminal, X } from 'lucide-react';
import './AICommandTerminal.css';

const SUBJECT_OPTIONS = [
    { label: 'App. of Info. & Comm. Tech.', code: 'AICT' },
    { label: 'Prog Fundamentals', code: 'PF' },
    { label: 'Applied Physics', code: 'AP' },
    { label: 'Functional English', code: 'FE' },
    { label: 'Pak Studies', code: 'PST' },
    { label: 'Islamic Studies', code: 'ISL' }
];

const UNI_BADGE_OPTIONS = [
    { label: 'assignment', desc: 'Coursework' },
    { label: 'quiz', desc: 'Assessment' },
    { label: 'exam', desc: 'Midterm / Final' },
    { label: 'lab', desc: 'Practical Lab' },
    { label: 'project', desc: 'Project' },
    { label: 'presentation', desc: 'Slides / Demo' },
    { label: 'revise', desc: 'Revision' }
];

const DAILY_CATEGORY_OPTIONS = [
    { label: 'Development', desc: 'Coding & Skills' },
    { label: 'Learning New', desc: 'Exploration' },
    { label: 'Leadership', desc: 'Planning' },
    { label: 'Writing Diary', desc: 'Reflection' },
    { label: 'Praying Namaz', desc: 'Prayers' }
];

const GOTO_PAGE_OPTIONS = [
    { label: 'Dashboard', value: 'dashboard', type: 'tab', desc: 'Main Workspace' },
    { label: 'Timetable', value: 'timetable', type: 'tab', desc: 'Weekly Schedule' },
    { label: 'Calendar', value: 'calendar', type: 'tab', desc: 'Deadlines' },
    { label: 'App. of Info. & Comm. Tech.', value: 'App. of Info. & Comm. Tech.', type: 'course', desc: 'AICT Outline' },
    { label: 'Prog Fundamentals', value: 'Prog Fundamentals', type: 'course', desc: 'PF Outline' },
    { label: 'Applied Physics', value: 'Applied Physics', type: 'course', desc: 'AP Outline' },
    { label: 'Functional English', value: 'Functional English', type: 'course', desc: 'FE Outline' },
    { label: 'Pak Studies', value: 'Pak Studies', type: 'course', desc: 'PST Outline' },
    { label: 'Islamic Studies', value: 'Islamic Studies', type: 'course', desc: 'ISL Outline' }
];

const THEME_OPTIONS = [
    { label: 'Dark Mode', value: 'dark', desc: 'Switch to dark theme' },
    { label: 'Light Mode', value: 'light', desc: 'Switch to light theme' }
];

const formatOffsetDate = (daysToAdd = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + daysToAdd);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function AICommandTerminal({
    appState = {},
    setAppState,
    tasks: propTasks,
    setTasks: propSetTasks,
    routineTasks: propRoutineTasks,
    setRoutineTasks: propSetRoutineTasks,
    completedTasks: propCompletedTasks,
    setCompletedTasks: propSetCompletedTasks,
    onMarkDone,
    onSelectCourse,
    darkMode: propDarkMode,
    setDarkMode: propSetDarkMode,
    setActiveTab: propSetActiveTab,
    setSelectedCourse: propSetSelectedCourse,
    isOpenExternal,
    setIsOpenExternal
}) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isOpen = typeof isOpenExternal === 'boolean' ? isOpenExternal : internalOpen;
    const setIsOpen = (val) => {
        if (typeof setIsOpenExternal === 'function') setIsOpenExternal(val);
        setInternalOpen(val);
    };

    const [isClosing, setIsClosing] = useState(false);
    const [step, setStep] = useState('ROOT');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [textValue, setTextValue] = useState('');
    const [customDateMode, setCustomDateMode] = useState(false);
    const [statusMessage, setStatusMessage] = useState('');
    const [completedSteps, setCompletedSteps] = useState([]);

    const [flowData, setFlowData] = useState({
        domain: '',       // 'uniTask' | 'dailyTask' | 'goto' | 'complete' | 'delete' | 'theme'
        mode: '',         // 'create' | 'edit' | 'complete' | 'delete'
        targetId: null,
        subjectOrCat: '',
        nature: '',
        title: '',
        date: ''
    });

    const textInputRef = useRef(null);
    const bottomAnchorRef = useRef(null);

    const tasks = Array.isArray(appState?.tasks) ? appState.tasks : Array.isArray(propTasks) ? propTasks : [];
    const routineTasks = Array.isArray(appState?.routineTasks) ? appState.routineTasks : Array.isArray(propRoutineTasks) ? propRoutineTasks : [];
    const completedTasks = Array.isArray(appState?.completedTasks) ? appState.completedTasks : Array.isArray(propCompletedTasks) ? propCompletedTasks : [];

    const resetWizard = () => {
        setStep('ROOT');
        setSelectedIndex(0);
        setTextValue('');
        setCustomDateMode(false);
        setStatusMessage('');
        setCompletedSteps([]);
        setFlowData({
            domain: '',
            mode: '',
            targetId: null,
            subjectOrCat: '',
            nature: '',
            title: '',
            date: ''
        });
    };

    const triggerOpen = () => {
        resetWizard();
        setIsClosing(false);
        setIsOpen(true);
    };

    const triggerClose = (callback) => {
        if (!isOpen) {
            if (typeof callback === 'function') callback();
            return;
        }
        setIsClosing(true);
        setTimeout(() => {
            setIsOpen(false);
            setIsClosing(false);
            resetWizard();
            if (typeof callback === 'function') callback();
        }, 160);
    };

    const saveUniversityTasks = (updatedTasks) => {
        if (typeof propSetTasks === 'function') propSetTasks(updatedTasks);
        if (typeof setAppState === 'function') {
            setAppState((prev) => ({ ...(prev || {}), tasks: updatedTasks }));
        }
        localStorage.setItem('bs_cs_tasks', JSON.stringify(updatedTasks));
    };

    const saveDailyTasks = (updatedRoutine) => {
        if (typeof propSetRoutineTasks === 'function') propSetRoutineTasks(updatedRoutine);
        if (typeof setAppState === 'function') {
            setAppState((prev) => ({ ...(prev || {}), routineTasks: updatedRoutine }));
        }
        localStorage.setItem('focusdesk_google_tasks', JSON.stringify(updatedRoutine));
    };

    const recordCompletedStep = (question, answer) => {
        setCompletedSteps((prev) => [...prev, { question, answer }]);
    };

    const getStepHeading = () => {
        if (step === 'ROOT') return 'Select command module';
        if (step === 'DOMAIN_PICK') return `Select task type (${flowData.domain})`;
        if (step === 'ACTION_MODE') return 'Select operation';
        if (step === 'PICK_EXISTING') {
            if (flowData.domain === 'complete') return 'Select task to complete';
            if (flowData.domain === 'delete') return 'Select task to delete';
            return 'Select task to edit';
        }
        if (step === 'SUBJECT_OR_CAT') {
            return flowData.targetDomain === 'uniTask' ? 'Select subject' : 'Select category';
        }
        if (step === 'NATURE') return 'Select task nature';
        if (step === 'TITLE') return 'Task title';
        if (step === 'DATE') return customDateMode ? 'Custom date' : 'Schedule date';
        if (step === 'GOTO_TARGET') return 'Navigate to';
        if (step === 'THEME_TARGET') return 'Select theme mode';
        return 'Select option';
    };

    const getCurrentOptions = () => {
        if (step === 'ROOT') {
            return [
                { label: 'uniTask', value: 'uniTask', meta: 'University tasks (Create/Edit)' },
                { label: 'dailyTask', value: 'dailyTask', meta: 'Daily routine (Create/Edit)' },
                { label: 'complete', value: 'complete', meta: 'Mark task as done' },
                { label: 'delete', value: 'delete', meta: 'Remove existing task' },
                { label: 'goto', value: 'goto', meta: 'Pages & outlines' },
                { label: 'theme', value: 'theme', meta: 'Toggle Dark / Light mode' }
            ];
        }
        if (step === 'DOMAIN_PICK') {
            return [
                { label: 'University Task', value: 'uniTask', meta: `${tasks.length} available` },
                { label: 'Daily Routine', value: 'dailyTask', meta: `${routineTasks.length} available` }
            ];
        }
        if (step === 'ACTION_MODE') {
            return [
                { label: 'Create', value: 'create', meta: 'New entry' },
                { label: 'Edit', value: 'edit', meta: 'Modify existing' }
            ];
        }
        if (step === 'PICK_EXISTING') {
            const targetList = flowData.targetDomain === 'uniTask' ? tasks : routineTasks;
            if (targetList.length === 0) return [];
            if (flowData.targetDomain === 'uniTask') {
                return targetList.map((t) => ({
                    label: t.title,
                    value: t.id,
                    meta: `${t.subject} · ${t.badge}`,
                    raw: t
                }));
            }
            return targetList.map((r) => ({
                label: r.text,
                value: r.id,
                meta: `${r.category} · ${r.date || 'Today'}`,
                raw: r
            }));
        }
        if (step === 'SUBJECT_OR_CAT') {
            if (flowData.targetDomain === 'uniTask') {
                return SUBJECT_OPTIONS.map((s) => ({
                    label: s.label,
                    value: s.label,
                    meta: s.code
                }));
            }
            return DAILY_CATEGORY_OPTIONS.map((c) => ({
                label: c.label,
                value: c.label,
                meta: c.desc
            }));
        }
        if (step === 'NATURE') {
            return UNI_BADGE_OPTIONS.map((b) => ({
                label: b.label,
                value: b.label,
                meta: b.desc
            }));
        }
        if (step === 'DATE' && !customDateMode) {
            const presets = [
                { label: `Today (${formatOffsetDate(0)})`, value: formatOffsetDate(0), meta: 'default' },
                { label: `Tomorrow (${formatOffsetDate(1)})`, value: formatOffsetDate(1), meta: '+1d' },
                { label: `In 3 Days (${formatOffsetDate(3)})`, value: formatOffsetDate(3), meta: '+3d' },
                { label: `Next Week (${formatOffsetDate(7)})`, value: formatOffsetDate(7), meta: '+7d' },
                { label: 'Custom date...', value: '__CUSTOM__', meta: 'type' }
            ];
            if (flowData.mode === 'edit' && flowData.date) {
                presets.unshift({ label: `Keep (${flowData.date})`, value: flowData.date, meta: 'current' });
            }
            return presets;
        }
        if (step === 'GOTO_TARGET') {
            return GOTO_PAGE_OPTIONS.map((g) => ({
                label: g.label,
                value: g.value,
                meta: g.desc,
                navType: g.type
            }));
        }
        if (step === 'THEME_TARGET') {
            return THEME_OPTIONS.map((t) => ({
                label: t.label,
                value: t.value,
                meta: t.desc
            }));
        }
        return [];
    };

    const handleSelectOption = (opt) => {
        if (!opt) return;

        if (step === 'ROOT') {
            recordCompletedStep(getStepHeading(), opt.label);
            const domain = opt.value;
            setFlowData((prev) => ({ ...prev, domain }));
            setSelectedIndex(0);

            if (domain === 'goto') {
                setStep('GOTO_TARGET');
            } else if (domain === 'theme') {
                setStep('THEME_TARGET');
            } else if (domain === 'complete' || domain === 'delete') {
                setFlowData((prev) => ({ ...prev, mode: domain }));
                setStep('DOMAIN_PICK');
            } else {
                setFlowData((prev) => ({ ...prev, targetDomain: domain }));
                setStep('ACTION_MODE');
            }
            return;
        }

        if (step === 'DOMAIN_PICK') {
            recordCompletedStep(getStepHeading(), opt.label);
            const targetDomain = opt.value;
            const targetList = targetDomain === 'uniTask' ? tasks : routineTasks;
            if (targetList.length === 0) {
                setStatusMessage(`No ${targetDomain === 'uniTask' ? 'university' : 'daily'} tasks available.`);
                return;
            }
            setFlowData((prev) => ({ ...prev, targetDomain }));
            setSelectedIndex(0);

            if (flowData.domain === 'complete' || flowData.domain === 'delete') {
                setStep('PICK_EXISTING');
            } else {
                setStep('ACTION_MODE');
            }
            return;
        }

        if (step === 'GOTO_TARGET') {
            recordCompletedStep(getStepHeading(), opt.label);
            setStatusMessage(`Done · Opening ${opt.label}`);
            triggerClose(() => {
                if (opt.navType === 'course') {
                    if (typeof onSelectCourse === 'function') onSelectCourse(opt.value);
                    if (typeof propSetSelectedCourse === 'function') propSetSelectedCourse(opt.value);
                    if (typeof propSetActiveTab === 'function') propSetActiveTab('courses');
                    if (typeof setAppState === 'function') {
                        setAppState((prev) => ({ ...(prev || {}), activeTab: 'courses', selectedCourse: opt.value }));
                    }
                } else {
                    if (typeof propSetActiveTab === 'function') propSetActiveTab(opt.value);
                    if (typeof setAppState === 'function') {
                        setAppState((prev) => ({ ...(prev || {}), activeTab: opt.value }));
                    }
                }
            });
            return;
        }

        if (step === 'THEME_TARGET') {
            recordCompletedStep(getStepHeading(), opt.label);
            const isDark = opt.value === 'dark';
            setStatusMessage(`Done · Switched to ${opt.label}`);
            triggerClose(() => {
                if (typeof propSetDarkMode === 'function') propSetDarkMode(isDark);
                document.documentElement.setAttribute('data-theme', opt.value);
                localStorage.setItem('focusdesk_dark_mode', String(isDark));
            });
            return;
        }

        if (step === 'ACTION_MODE') {
            recordCompletedStep(getStepHeading(), opt.label);
            const mode = opt.value;
            const targetList = flowData.targetDomain === 'uniTask' ? tasks : routineTasks;
            if (mode === 'edit' && targetList.length === 0) {
                setStatusMessage(`No existing tasks to edit.`);
                return;
            }
            setFlowData((prev) => ({ ...prev, mode }));
            setSelectedIndex(0);
            setStep(mode === 'edit' ? 'PICK_EXISTING' : 'SUBJECT_OR_CAT');
            return;
        }

        if (step === 'PICK_EXISTING') {
            recordCompletedStep(getStepHeading(), opt.label);
            const raw = opt.raw;

            if (flowData.domain === 'complete') {
                if (flowData.targetDomain === 'uniTask') {
                    setStatusMessage(`Done · Completed "${raw.title}"`);
                    triggerClose(() => {
                        if (typeof onMarkDone === 'function') onMarkDone(raw);
                    });
                } else {
                    setStatusMessage(`Done · Completed "${raw.text}"`);
                    triggerClose(() => {
                        saveDailyTasks(routineTasks.map((r) => r.id === raw.id ? { ...r, done: true } : r));
                    });
                }
                return;
            }

            if (flowData.domain === 'delete') {
                if (flowData.targetDomain === 'uniTask') {
                    setStatusMessage(`Done · Deleted "${raw.title}"`);
                    triggerClose(() => saveUniversityTasks(tasks.filter((t) => t.id !== raw.id)));
                } else {
                    setStatusMessage(`Done · Deleted "${raw.text}"`);
                    triggerClose(() => saveDailyTasks(routineTasks.filter((r) => r.id !== raw.id)));
                }
                return;
            }

            // Edit flow setup
            if (flowData.targetDomain === 'uniTask') {
                const subIdx = Math.max(0, SUBJECT_OPTIONS.findIndex((s) => s.label === raw.subject));
                setFlowData((prev) => ({
                    ...prev,
                    targetId: raw.id,
                    subjectOrCat: raw.subject,
                    nature: raw.badge,
                    title: raw.title,
                    date: raw.date
                }));
                setSelectedIndex(subIdx);
            } else {
                const catIdx = Math.max(0, DAILY_CATEGORY_OPTIONS.findIndex((c) => c.label === raw.category));
                setFlowData((prev) => ({
                    ...prev,
                    targetId: raw.id,
                    subjectOrCat: raw.category,
                    title: raw.text,
                    date: raw.date || formatOffsetDate(0)
                }));
                setSelectedIndex(catIdx);
            }
            setStep('SUBJECT_OR_CAT');
            return;
        }

        if (step === 'SUBJECT_OR_CAT') {
            recordCompletedStep(getStepHeading(), opt.label);
            const updatedData = { ...flowData, subjectOrCat: opt.value };
            setFlowData(updatedData);
            if (flowData.targetDomain === 'uniTask') {
                const badgeIdx = updatedData.nature
                    ? Math.max(0, UNI_BADGE_OPTIONS.findIndex((b) => b.label === updatedData.nature))
                    : 0;
                setSelectedIndex(badgeIdx);
                setStep('NATURE');
            } else {
                setTextValue(updatedData.title || '');
                setStep('TITLE');
            }
            return;
        }

        if (step === 'NATURE') {
            recordCompletedStep(getStepHeading(), opt.label);
            const updatedData = { ...flowData, nature: opt.value };
            setFlowData(updatedData);
            setTextValue(updatedData.title || '');
            setStep('TITLE');
            return;
        }

        if (step === 'DATE') {
            if (opt.value === '__CUSTOM__') {
                setCustomDateMode(true);
                setTextValue(flowData.date || formatOffsetDate(0));
                return;
            }
            recordCompletedStep(getStepHeading(), opt.value);
            executeTaskSave(flowData.targetDomain, flowData.mode, flowData.targetId, flowData.subjectOrCat, flowData.nature, flowData.title, opt.value);
        }
    };

    const executeTaskSave = (domain, mode, targetId, subjectOrCat, nature, title, date) => {
        if (domain === 'uniTask') {
            if (mode === 'edit' && targetId !== null) {
                const updated = tasks.map((t) =>
                    t.id === targetId ? { ...t, subject: subjectOrCat, badge: nature, title, date } : t
                );
                setStatusMessage(`Done · Updated "${title}"`);
                triggerClose(() => saveUniversityTasks(updated));
            } else {
                const newTask = {
                    id: Date.now(),
                    subject: subjectOrCat,
                    badge: nature,
                    title,
                    date,
                    subtasks: []
                };
                setStatusMessage(`Done · Created "${title}"`);
                triggerClose(() => saveUniversityTasks([newTask, ...tasks]));
            }
        } else {
            if (mode === 'edit' && targetId !== null) {
                const updated = routineTasks.map((r) =>
                    r.id === targetId ? { ...r, category: subjectOrCat, text: title, date } : r
                );
                setStatusMessage(`Done · Updated "${title}"`);
                triggerClose(() => saveDailyTasks(updated));
            } else {
                const newRoutine = {
                    id: Date.now(),
                    text: title,
                    category: subjectOrCat,
                    done: false,
                    date,
                    repeat: 'none',
                    subtasks: []
                };
                setStatusMessage(`Done · Created "${title}"`);
                triggerClose(() => saveDailyTasks([newRoutine, ...routineTasks]));
            }
        }
    };

    const handleTextStepSubmit = (e) => {
        e.preventDefault();
        if (step === 'TITLE') {
            const finalTitle =
                textValue.trim() ||
                (flowData.targetDomain === 'uniTask' ? 'No title assigned for the task' : 'Daily Routine Task');
            recordCompletedStep(getStepHeading(), finalTitle);
            setFlowData((prev) => ({ ...prev, title: finalTitle }));
            setTextValue('');
            setSelectedIndex(0);
            setCustomDateMode(false);
            setStep('DATE');
            return;
        }

        if (step === 'DATE' && customDateMode) {
            const finalDate = textValue.trim() || formatOffsetDate(0);
            recordCompletedStep('Schedule date', finalDate);
            executeTaskSave(flowData.targetDomain, flowData.mode, flowData.targetId, flowData.subjectOrCat, flowData.nature, flowData.title, finalDate);
        }
    };

    useEffect(() => {
        if (isOpen && (step === 'TITLE' || (step === 'DATE' && customDateMode))) {
            setTimeout(() => textInputRef.current?.focus(), 20);
        }
    }, [isOpen, step, customDateMode]);

    useEffect(() => {
        bottomAnchorRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [completedSteps, step, customDateMode, statusMessage]);

    useEffect(() => {
        const handleGlobalKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                if (isOpen && !isClosing) {
                    triggerClose();
                } else if (!isOpen) {
                    triggerOpen();
                }
                return;
            }

            if (isOpen && !isClosing) {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    if (step !== 'ROOT') {
                        resetWizard();
                    } else {
                        triggerClose();
                    }
                    return;
                }

                const isTextStep = step === 'TITLE' || (step === 'DATE' && customDateMode);
                if (!isTextStep) {
                    const options = getCurrentOptions();
                    if (options.length === 0) return;

                    if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setSelectedIndex((prev) => (prev + 1) % options.length);
                    } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        setSelectedIndex((prev) => (prev - 1 + options.length) % options.length);
                    } else if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSelectOption(options[selectedIndex]);
                    }
                }
            }
        };

        window.addEventListener('keydown', handleGlobalKeyDown);
        return () => window.removeEventListener('keydown', handleGlobalKeyDown);
    }, [isOpen, isClosing, step, selectedIndex, customDateMode, flowData, tasks, routineTasks]);

    if (!isOpen) return null;

    const options = getCurrentOptions();
    const isTextStep = step === 'TITLE' || (step === 'DATE' && customDateMode);

    return (
        <div
            className={`cli-overlay-backdrop ${isClosing ? 'cli-closing' : ''}`}
            onClick={() => triggerClose()}
        >
            <div
                className={`cli-terminal-window ${isClosing ? 'cli-closing' : ''}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="cli-terminal-header">
                    <div className="cli-header-left">
                        <Terminal size={14} />
                        <span>FOCUSDESK - Command Line Interface</span>
                    </div>
                    <div className="cli-header-right">
                        <span className="cli-shortcut-badge">↑↓ Select · Enter confirm · Esc reset</span>
                        <button type="button" className="cli-close-btn" onClick={() => triggerClose()}>
                            <X size={14} />
                        </button>
                    </div>
                </div>

                <div className="cli-content-body">
                    {completedSteps.map((item, idx) => (
                        <div key={idx} className="cli-history-line">
                            <span className="cli-check-icon">✓</span>
                            <span className="cli-history-q">{item.question}</span>
                            <span className="cli-history-sep">·</span>
                            <span className="cli-history-ans">{item.answer}</span>
                        </div>
                    ))}

                    {!statusMessage && (
                        <>
                            <div className="cli-active-prompt">
                                <span className="cli-diamond">◆</span>
                                <span>{getStepHeading()}</span>
                                <span className="cli-hint-inline">
                                    {isTextStep ? '(enter to confirm)' : '(use arrows)'}
                                </span>
                            </div>

                            {!isTextStep ? (
                                <div className="cli-options-list">
                                    {options.length === 0 ? (
                                        <div style={{ padding: '4px 0', color: 'var(--cli-muted)', fontSize: '13px' }}>
                                            No items available for this selection. Press ESC to restart.
                                        </div>
                                    ) : (
                                        options.map((opt, idx) => {
                                            const isSelected = idx === selectedIndex;
                                            return (
                                                <div
                                                    key={`${opt.value}-${idx}`}
                                                    className={`cli-option-item ${isSelected ? 'is-selected' : ''}`}
                                                    onMouseEnter={() => setSelectedIndex(idx)}
                                                    onClick={() => handleSelectOption(opt)}
                                                >
                                                    <span className="cli-option-pointer">
                                                        {isSelected ? '❯' : ''}
                                                    </span>
                                                    <span className="cli-option-text">{opt.label}</span>
                                                    {opt.meta && (
                                                        <span className="cli-option-tag">— {opt.meta}</span>
                                                    )}
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            ) : (
                                <form className="cli-inline-form" onSubmit={handleTextStepSubmit}>
                                    <span className="cli-inline-cursor">❯</span>
                                    <input
                                        ref={textInputRef}
                                        type="text"
                                        value={textValue}
                                        onChange={(e) => setTextValue(e.target.value)}
                                        placeholder={
                                            step === 'TITLE'
                                                ? 'Enter title or press Enter for default...'
                                                : 'e.g. Dec 15, 2026...'
                                        }
                                        className="cli-inline-input"
                                        spellCheck={false}
                                        autoComplete="off"
                                    />
                                </form>
                            )}
                        </>
                    )}

                    {statusMessage && (
                        <div className="cli-status-line">
                            <span>✓</span>
                            <span>{statusMessage}</span>
                        </div>
                    )}

                    <div ref={bottomAnchorRef} />
                </div>
            </div>
        </div>
    );
}