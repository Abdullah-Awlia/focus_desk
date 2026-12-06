import React, { useState, useEffect, forwardRef, useImperativeHandle, useRef } from 'react';
import {
    Plus,
    Check,
    Trash2,
    Calendar,
    Repeat,
    Sparkles,
    ListTodo,
    X,
    Tag
} from 'lucide-react';
import './GoogleTasksManager.css';

const repeatOptions = [
    { label: 'Does not repeat', value: 'none' },
    { label: 'Daily', value: 'daily' },
    { label: 'Weekly', value: 'weekly' },
    { label: 'Monthly', value: 'monthly' }
];

const DEFAULT_CATEGORIES = ['Development', 'Leadership', 'Learning New', 'Writing Diary', 'Praying Namaz', 'Reminder', 'Think'];

const GoogleTasksManager = forwardRef(({ routineTasks, setRoutineTasks, triggerDeleteConfirmation }, ref) => {
    const [newTaskText, setNewTaskText] = useState('');
    const [selectedDate, setSelectedDate] = useState(() =>
        new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    );
    const [selectedRepeat, setSelectedRepeat] = useState('none');

    const [categories, setCategories] = useState(() => {
        try {
            const saved = localStorage.getItem('focusdesk_routine_categories');
            return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
        } catch {
            return DEFAULT_CATEGORIES;
        }
    });
    const [selectedCategory, setSelectedCategory] = useState(DEFAULT_CATEGORIES[0]);
    const [isCreatingCategory, setIsCreatingCategory] = useState(false);
    const [newCatName, setNewCatName] = useState('');

    const [showOptions, setShowOptions] = useState(false);
    const [showCatOptions, setShowCatOptions] = useState(false);
    const [viewMode, setViewMode] = useState('all');

    const inputRef = useRef(null);

    useImperativeHandle(ref, () => ({
        focusInput: () => {
            if (inputRef.current) {
                inputRef.current.focus();
                inputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    }));

    useEffect(() => {
        localStorage.setItem('focusdesk_routine_categories', JSON.stringify(categories));
    }, [categories]);

    useEffect(() => {
        const handleGlobalKeyDown = (e) => {
            const activeTag = document.activeElement?.tagName;
            const isTypingField = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';
            const modalOpen = Boolean(document.querySelector('.fullscreen-blur-overlay'));

            if (!isTypingField && !modalOpen && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
                if (inputRef.current) {
                    inputRef.current.focus();
                }
            }
        };

        window.addEventListener('keydown', handleGlobalKeyDown);
        return () => window.removeEventListener('keydown', handleGlobalKeyDown);
    }, []);

    const updateTasks = (updated) => {
        setRoutineTasks(updated);
        localStorage.setItem('focusdesk_google_tasks', JSON.stringify(updated));
    };

    const handleAddTask = (e) => {
        e.preventDefault();
        if (!newTaskText.trim()) return;

        const newTask = {
            id: Date.now(),
            text: newTaskText.trim(),
            category: selectedCategory,
            done: false,
            date: selectedDate,
            repeat: selectedRepeat,
            subtasks: []
        };

        updateTasks([newTask, ...routineTasks]);
        setNewTaskText('');
        setSelectedRepeat('none');
        setShowOptions(false);
    };

    const handleAddCustomCategory = (e) => {
        e.preventDefault();
        if (!newCatName.trim()) return;
        const formatted = newCatName.trim();
        if (!categories.includes(formatted)) {
            const updated = [...categories, formatted];
            setCategories(updated);
            setSelectedCategory(formatted);
        }
        setNewCatName('');
        setIsCreatingCategory(false);
        setShowCatOptions(false);
    };

    const handleDeleteCategory = (catToDelete, e) => {
        e.stopPropagation();
        const updated = categories.filter(c => c !== catToDelete);
        setCategories(updated);
        if (selectedCategory === catToDelete) {
            setSelectedCategory(updated[0] || 'General');
        }
    };

    const toggleTaskDone = (id) => {
        const updated = routineTasks.map(t => {
            if (t.id === id) {
                const nextDone = !t.done;
                let nextDate = t.date;
                if (nextDone && t.repeat !== 'none') {
                    const curr = new Date(t.date || Date.now());
                    if (!isNaN(curr)) {
                        if (t.repeat === 'daily') curr.setDate(curr.getDate() + 1);
                        else if (t.repeat === 'weekly') curr.setDate(curr.getDate() + 7);
                        else if (t.repeat === 'monthly') curr.setMonth(curr.getMonth() + 1);
                        nextDate = curr.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                    }
                }
                return { ...t, done: nextDone, date: nextDate };
            }
            return t;
        });
        updateTasks(updated);
    };

    const deleteTask = (id) => {
        const taskToDelete = routineTasks.find(t => t.id === id);
        const taskText = taskToDelete ? taskToDelete.text : 'this routine task';

        triggerDeleteConfirmation(
            'Delete Routine Task',
            `Are you sure you want to delete "${taskText}"?`,
            () => {
                const updated = routineTasks.filter(t => t.id !== id);
                updateTasks(updated);
            }
        );
    };

    const toggleSubtask = (taskId, subId) => {
        const updated = routineTasks.map(t => {
            if (t.id === taskId) {
                return {
                    ...t,
                    subtasks: (t.subtasks || []).map(s => s.id === subId ? { ...s, done: !s.done } : s)
                };
            }
            return t;
        });
        updateTasks(updated);
    };

    const activeTasks = routineTasks.filter(t => !t.done);
    const completedTasks = routineTasks.filter(t => t.done);
    const displayedTasks = viewMode === 'all' ? routineTasks : completedTasks;

    return (
        <div className="google-tasks-container">
            <div className="gtasks-header">
                <div className="gtasks-title-group">
                    <ListTodo size={14} style={{ marginRight: '3px' }} />
                    <h3>Daily Routine &amp; Tasks</h3>
                </div>
                <div className="gtasks-tabs">
                    <button
                        type="button"
                        className={`gtasks-tab ${viewMode === 'all' ? 'active' : ''}`}
                        onClick={() => setViewMode('all')}
                    >
                        Active ({activeTasks.length})
                    </button>
                    <button
                        type="button"
                        className={`gtasks-tab ${viewMode === 'completed' ? 'active' : ''}`}
                        onClick={() => setViewMode('completed')}
                    >
                        Completed ({completedTasks.length})
                    </button>
                </div>
            </div>

            <form onSubmit={handleAddTask} className="gtasks-add-form">
                <div className="gtasks-input-wrapper">
                    {/* Category Selector Pill */}
                    <div className="gtasks-category-dropdown-wrapper">
                        <button
                            type="button"
                            className="gtasks-category-trigger-btn"
                            onClick={() => {
                                setShowCatOptions(!showCatOptions);
                                setShowOptions(false);
                            }}
                            title="Select Category"
                        >
                            <Tag size={13} />
                            <span>{selectedCategory}</span>
                        </button>

                        {showCatOptions && (
                            <div className="gtasks-options-popup category-popup-menu">
                                <div className="gtasks-option-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span>Category:</span>
                                    <button
                                        type="button"
                                        onClick={() => setIsCreatingCategory(!isCreatingCategory)}
                                        className="gtasks-new-cat-btn"
                                    >
                                        <Plus size={11} /> New
                                    </button>
                                </div>

                                {isCreatingCategory && (
                                    <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
                                        <input
                                            type="text"
                                            placeholder="Category name..."
                                            value={newCatName}
                                            onChange={(e) => setNewCatName(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    handleAddCustomCategory(e);
                                                }
                                            }}
                                            className="gtasks-sub-input"
                                            autoFocus
                                        />
                                        <button
                                            type="button"
                                            onClick={handleAddCustomCategory}
                                            style={{ background: 'var(--text-heading)', color: '#fff', border: 'none', borderRadius: '4px', padding: '0 8px', cursor: 'pointer' }}
                                        >
                                            <Plus size={13} />
                                        </button>
                                    </div>
                                )}

                                <div className="gtasks-repeat-pills" style={{ maxHeight: '160px', overflowY: 'auto' }}>
                                    {categories.map(cat => (
                                        <div key={cat} style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                                            <button
                                                type="button"
                                                className={`gtasks-repeat-pill ${selectedCategory === cat ? 'active' : ''}`}
                                                onClick={() => {
                                                    setSelectedCategory(cat);
                                                    setShowCatOptions(false);
                                                }}
                                                style={{ flex: 1, textAlign: 'left' }}
                                            >
                                                {cat}
                                            </button>
                                            {categories.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={(e) => handleDeleteCategory(cat, e)}
                                                    style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px', marginLeft: '4px' }}
                                                    title="Delete Category"
                                                >
                                                    <X size={12} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <input
                        ref={inputRef}
                        type="text"
                        placeholder="Add routine task..."
                        value={newTaskText}
                        onChange={(e) => setNewTaskText(e.target.value)}
                        className="gtasks-main-input"
                    />

                    <div className="gtasks-quick-actions">
                        <button
                            type="button"
                            className={`gtasks-icon-btn ${selectedRepeat !== 'none' ? 'active' : ''}`}
                            onClick={() => {
                                setShowOptions(!showOptions);
                                setShowCatOptions(false);
                            }}
                            title="Repeat Schedule"
                        >
                            <Repeat size={14} />
                        </button>
                    </div>
                </div>

                {showOptions && (
                    <div className="gtasks-options-popup">
                        <div className="gtasks-option-label">Repeat Task:</div>
                        <div className="gtasks-repeat-pills">
                            {repeatOptions.map(opt => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    className={`gtasks-repeat-pill ${selectedRepeat === opt.value ? 'active' : ''}`}
                                    onClick={() => {
                                        setSelectedRepeat(opt.value);
                                        setShowOptions(false);
                                    }}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {newTaskText.trim() && (
                    <button type="submit" className="gtasks-submit-btn">
                        <Plus size={15} /> Save Task
                    </button>
                )}
            </form>

            <div className="gtasks-list">
                {displayedTasks.length === 0 ? (
                    <div className="gtasks-empty">
                        <p>No routine tasks found.</p>
                    </div>
                ) : (
                    displayedTasks.map(task => (
                        <div key={task.id} className={`gtasks-item-card ${task.done ? 'done' : ''}`}>
                            <div className="gtasks-item-main">
                                <div className="gtasks-checkbox-label">
                                    <span
                                        className="gtasks-checkbox"
                                        onClick={() => toggleTaskDone(task.id)}
                                    >
                                        {task.done && <Check size={11} />}
                                    </span>

                                    <span className={`gtasks-text ${task.done ? 'completed' : ''}`}>
                                        <span style={{ fontSize: '10.5px', fontWeight: '800', color: 'var(--text-muted)', marginRight: '6px', background: 'var(--bg-subtle)', padding: '1px 6px', borderRadius: '4px', border: '1px solid var(--border-light)' }}>
                                            {task.category || 'Routine'}
                                        </span>
                                        {task.text}
                                    </span>
                                </div>

                                <div className="gtasks-item-controls">
                                    {task.repeat && task.repeat !== 'none' && (
                                        <span className="gtasks-badge-repeat">
                                            <Repeat size={11} /> {task.repeat}
                                        </span>
                                    )}
                                    {task.date && (
                                        <span className="gtasks-badge-date">
                                            <Calendar size={11} /> {task.date}
                                        </span>
                                    )}
                                    <button
                                        type="button"
                                        className="gtasks-delete-btn"
                                        onClick={() => deleteTask(task.id)}
                                        title="Delete Task"
                                    >
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            </div>

                            {(task.subtasks || []).length > 0 && (
                                <div className="gtasks-subtasks-section" style={{ marginTop: '6px', paddingLeft: '24px' }}>
                                    <div className="gtasks-subtasks-list" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        {task.subtasks.map(sub => (
                                            <div key={sub.id} className="gtasks-subtask-row" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span
                                                    className="gtasks-sub-check"
                                                    onClick={() => toggleSubtask(task.id, sub.id)}
                                                    style={{ width: '12px', height: '12px', border: '1px solid var(--border-color)', borderRadius: '3px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: sub.done ? 'var(--text-heading)' : 'transparent', color: '#fff' }}
                                                >
                                                    {sub.done && <Check size={9} />}
                                                </span>
                                                <span className={`gtasks-sub-text ${sub.done ? 'done' : ''}`} style={{ fontSize: '12px', color: sub.done ? 'var(--text-muted)' : 'var(--text-body)', textDecoration: sub.done ? 'line-through' : 'none' }}>
                                                    {sub.text}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
});

export default GoogleTasksManager;