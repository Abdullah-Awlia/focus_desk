import React, { useState, useEffect, forwardRef, useImperativeHandle, useRef, useCallback } from 'react';
import {
    Plus,
    Check,
    Trash2,
    ListTodo,
    Tag,
    ChevronDown,
    CornerDownRight
} from 'lucide-react';
import './GoogleTasksManager.css';

const DEFAULT_CATEGORIES = [
    'Development',
    'Leadership',
    'Learning New',
    'Writing Diary',
    'Praying Namaz',
    'Reminder',
    'Think'
];

const readRoutineCategories = () => {
    try {
        const saved = localStorage.getItem('focusdesk_routine_categories');
        const parsed = saved ? JSON.parse(saved) : null;
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CATEGORIES;
    } catch {
        return DEFAULT_CATEGORIES;
    }
};

const GoogleTasksManager = forwardRef(({
    routineTasks,
    setRoutineTasks,
    triggerDeleteConfirmation,
    onHideRoutine
}, ref) => {
    const [newTaskText, setNewTaskText] = useState('');
    const [selectedDate] = useState(() =>
        new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    );

    const [categories, setCategories] = useState(readRoutineCategories);
    const [selectedCategory, setSelectedCategory] = useState(() => readRoutineCategories()[0]);

    const [showCatOptions, setShowCatOptions] = useState(false);
    const [viewMode, setViewMode] = useState('all');

    const [activeSubtaskInputId, setActiveSubtaskInputId] = useState(null);
    const [subtaskDrafts, setSubtaskDrafts] = useState({});

    const inputRef = useRef(null);
    const catMenuRef = useRef(null);

    const syncCategoriesFromStorage = useCallback(() => {
        const nextCategories = readRoutineCategories();
        setCategories(nextCategories);
        setSelectedCategory((prev) => (nextCategories.includes(prev) ? prev : nextCategories[0]));
    }, []);

    useImperativeHandle(ref, () => ({
        focusInput: () => {
            syncCategoriesFromStorage();
            if (inputRef.current) {
                inputRef.current.focus();
                inputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    }), [syncCategoriesFromStorage]);

    useEffect(() => {
        syncCategoriesFromStorage();

        const handleStorageChange = (e) => {
            if (!e.key || e.key === 'focusdesk_routine_categories') {
                syncCategoriesFromStorage();
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [syncCategoriesFromStorage]);

    useEffect(() => {
        if (!showCatOptions) return;

        const handleClose = (e) => {
            if (e.type === 'keydown' && e.key === 'Escape') {
                setShowCatOptions(false);
            } else if (e.type === 'mousedown' && catMenuRef.current && !catMenuRef.current.contains(e.target)) {
                setShowCatOptions(false);
            }
        };

        document.addEventListener('mousedown', handleClose);
        document.addEventListener('keydown', handleClose);
        return () => {
            document.removeEventListener('mousedown', handleClose);
            document.removeEventListener('keydown', handleClose);
        };
    }, [showCatOptions]);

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
            subtasks: [],
            date: selectedDate
        };

        updateTasks([newTask, ...routineTasks]);
        setNewTaskText('');
    };

    const toggleTaskDone = (id) => {
        const updated = routineTasks.map((t) =>
            t.id === id ? { ...t, done: !t.done } : t
        );
        updateTasks(updated);
    };

    const handleAddSubtask = (e, taskId) => {
        e.preventDefault();
        const text = (subtaskDrafts[taskId] || '').trim();
        if (!text) return;

        const updated = routineTasks.map((t) => {
            if (t.id !== taskId) return t;
            const existing = Array.isArray(t.subtasks) ? t.subtasks : [];
            return {
                ...t,
                subtasks: [...existing, { id: `${taskId}-${Date.now()}`, text, done: false }]
            };
        });

        updateTasks(updated);
        setSubtaskDrafts((prev) => ({ ...prev, [taskId]: '' }));
    };

    const toggleSubtaskDone = (taskId, subtaskId) => {
        const updated = routineTasks.map((t) => {
            if (t.id !== taskId) return t;
            const nextSubs = (t.subtasks || []).map((s) =>
                s.id === subtaskId ? { ...s, done: !s.done } : s
            );
            return { ...t, subtasks: nextSubs };
        });
        updateTasks(updated);
    };

    const deleteSubtask = (taskId, subtaskId) => {
        const updated = routineTasks.map((t) => {
            if (t.id !== taskId) return t;
            return {
                ...t,
                subtasks: (t.subtasks || []).filter((s) => s.id !== subtaskId)
            };
        });
        updateTasks(updated);
    };

    const deleteTask = (id) => {
        const taskToDelete = routineTasks.find((t) => t.id === id);
        const taskText = taskToDelete ? taskToDelete.text : 'this task';

        triggerDeleteConfirmation(
            'Delete Routine Task',
            `Delete "${taskText}"?`,
            () => {
                const updated = routineTasks.filter((t) => t.id !== id);
                updateTasks(updated);
            }
        );
    };

    const activeTasks = routineTasks.filter((t) => !t.done);
    const completedTasks = routineTasks.filter((t) => t.done);
    const displayedTasks = viewMode === 'all' ? routineTasks : completedTasks;

    return (
        <div className="google-tasks-container">
            <div className="gtasks-header">
                <div className="gtasks-title-group">
                    <ListTodo size={13} />
                    <h3>Daily Tasks</h3>
                </div>
                <div className="gtasks-header-right">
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
                            Done ({completedTasks.length})
                        </button>
                    </div>
                    {onHideRoutine && (
                        <button
                            type="button"
                            className="routine-toggle-btn hide-routine-btn"
                            onClick={onHideRoutine}
                            title="Hide Routine (Alt+D)"
                        >
                            <span>Hide</span>
                        </button>
                    )}
                </div>
            </div>

            <form onSubmit={handleAddTask} className="gtasks-add-form">
                <div className="gtasks-input-wrapper">
                    <div
                        ref={catMenuRef}
                        className="gtasks-category-dropdown-wrapper uni-quick-chip-wrap"
                    >
                        <button
                            type="button"
                            className="gtasks-category-trigger-btn"
                            onClick={() => {
                                syncCategoriesFromStorage();
                                setShowCatOptions((prev) => !prev);
                            }}
                            aria-expanded={showCatOptions}
                        >
                            <Tag size={11} />
                            <span>{selectedCategory}</span>
                            <ChevronDown size={11} />
                        </button>

                        {showCatOptions && (
                            <div className="uni-quick-popover category-popup-menu">
                                <div className="uni-quick-popover-title">Category</div>
                                {categories.map((cat) => (
                                    <button
                                        key={cat}
                                        type="button"
                                        className={`uni-quick-popover-item ${selectedCategory === cat ? 'active' : ''}`}
                                        onClick={() => {
                                            setSelectedCategory(cat);
                                            setShowCatOptions(false);
                                            inputRef.current?.focus();
                                        }}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <input
                        ref={inputRef}
                        type="text"
                        placeholder="Create daily tasks..."
                        value={newTaskText}
                        onChange={(e) => setNewTaskText(e.target.value)}
                        className="gtasks-main-input"
                    />
                </div>

                {newTaskText.trim() && (
                    <button type="submit" className="gtasks-submit-btn">
                        <Plus size={13} /> Save
                    </button>
                )}
            </form>

            <div className="gtasks-list">
                {displayedTasks.length === 0 ? (
                    <div className="gtasks-empty">
                        <p>No daily tasks yet.</p>
                    </div>
                ) : (
                    displayedTasks.map((task) => {
                        const subtasks = Array.isArray(task.subtasks) ? task.subtasks : [];
                        const isAddingSub = activeSubtaskInputId === task.id;

                        return (
                            <div
                                key={task.id}
                                className={`gtasks-item-card ${task.done ? 'done' : ''}`}
                            >
                                <div className="gtasks-item-main">
                                    <div
                                        className="gtasks-checkbox-label"
                                        onClick={() => toggleTaskDone(task.id)}
                                    >
                                        <span className="gtasks-checkbox">
                                            {task.done && <Check size={10} />}
                                        </span>

                                        <span className={`gtasks-text ${task.done ? 'completed' : ''}`}>
                                            <span className="gtasks-category-tag">
                                                {task.category || 'Routine'}
                                            </span>
                                            {task.text}
                                        </span>
                                    </div>

                                    <div className="gtasks-item-controls">
                                        <button
                                            type="button"
                                            className="gtasks-sub-trigger"
                                            onClick={() =>
                                                setActiveSubtaskInputId((prev) => (prev === task.id ? null : task.id))
                                            }
                                            title="Add subtask"
                                            aria-label="Add subtask"
                                        >
                                            <Plus size={12} />
                                            {subtasks.length > 0 && <span>{subtasks.length}</span>}
                                        </button>

                                        <button
                                            type="button"
                                            className="gtasks-delete-btn gtasks-hover-trash"
                                            onClick={() => deleteTask(task.id)}
                                            aria-label="Delete routine item"
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                </div>

                                {subtasks.length > 0 && (
                                    <div className="gtasks-subtask-list">
                                        {subtasks.map((sub) => (
                                            <div key={sub.id} className="gtasks-subtask-row">
                                                <button
                                                    type="button"
                                                    className={`gtasks-subtask-check ${sub.done ? 'done' : ''}`}
                                                    onClick={() => toggleSubtaskDone(task.id, sub.id)}
                                                    aria-label="Toggle subtask"
                                                >
                                                    {sub.done && <Check size={9} />}
                                                </button>
                                                <span className={`gtasks-subtask-text ${sub.done ? 'completed' : ''}`}>
                                                    {sub.text}
                                                </span>
                                                <button
                                                    type="button"
                                                    className="gtasks-subtask-del"
                                                    onClick={() => deleteSubtask(task.id, sub.id)}
                                                    aria-label="Delete subtask"
                                                >
                                                    <Trash2 size={11} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {isAddingSub && (
                                    <form
                                        onSubmit={(e) => handleAddSubtask(e, task.id)}
                                        className="gtasks-subtask-form"
                                    >
                                        <CornerDownRight size={11} className="gtasks-subtask-arrow" />
                                        <input
                                            type="text"
                                            value={subtaskDrafts[task.id] || ''}
                                            onChange={(e) =>
                                                setSubtaskDrafts((prev) => ({
                                                    ...prev,
                                                    [task.id]: e.target.value
                                                }))
                                            }
                                            placeholder="Subtask..."
                                            className="gtasks-subtask-input"
                                            autoFocus
                                        />
                                        <button type="submit" className="gtasks-subtask-add-btn">
                                            Add
                                        </button>
                                    </form>
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
});

export default GoogleTasksManager;