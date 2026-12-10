import React, { useState, useEffect, forwardRef, useImperativeHandle, useRef, useCallback } from 'react';
import {
    Plus,
    Check,
    Trash2,
    ListTodo,
    Tag,
    ChevronDown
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

const GoogleTasksManager = forwardRef(({ routineTasks, setRoutineTasks, triggerDeleteConfirmation }, ref) => {
    const [newTaskText, setNewTaskText] = useState('');
    const [selectedDate] = useState(() =>
        new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    );

    const [categories, setCategories] = useState(readRoutineCategories);
    const [selectedCategory, setSelectedCategory] = useState(() => readRoutineCategories()[0]);

    const [showCatOptions, setShowCatOptions] = useState(false);
    const [viewMode, setViewMode] = useState('all');

    const inputRef = useRef(null);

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

    // Global keyboard shortcut to focus input when typing directly on the keyboard
    useEffect(() => {
        const handleGlobalKeyDown = (e) => {
            const activeTag = document.activeElement?.tagName;
            const isTypingField =
                activeTag === 'INPUT' ||
                activeTag === 'TEXTAREA' ||
                activeTag === 'SELECT' ||
                document.activeElement?.isContentEditable;
            const modalOpen = Boolean(
                document.querySelector('.fullscreen-blur-overlay') ||
                document.querySelector('.cli-overlay-backdrop')
            );

            if (!isTypingField && !modalOpen && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
                if (inputRef.current) {
                    inputRef.current.focus();
                }
            }
        };

        window.addEventListener('keydown', handleGlobalKeyDown);
        return () => window.removeEventListener('keydown', handleGlobalKeyDown);
    }, []);

    // Listen to localStorage changes for focusdesk_routine_categories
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
            date: selectedDate
        };

        updateTasks([newTask, ...routineTasks]);
        setNewTaskText('');
    };

    const toggleTaskDone = (id) => {
        const updated = routineTasks.map(t =>
            t.id === id ? { ...t, done: !t.done } : t
        );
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
                    <div
                        className="gtasks-category-dropdown-wrapper uni-quick-chip-wrap hover-menu-anchor"
                        onMouseEnter={() => {
                            syncCategoriesFromStorage();
                            setShowCatOptions(true);
                        }}
                        onMouseLeave={() => setShowCatOptions(false)}
                    >
                        <button
                            type="button"
                            className="gtasks-category-trigger-btn"
                            data-tooltip="Choose Category"
                            data-tooltip-pos="top"
                        >
                            <Tag size={13} />
                            <span>{selectedCategory}</span>
                            <ChevronDown size={11} />
                        </button>

                        {showCatOptions && (
                            <div className="uni-quick-popover hover-popover category-popup-menu">
                                <div className="uni-quick-popover-title">Task Category</div>
                                {categories.map(cat => (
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
                        placeholder="Add routine task..."
                        value={newTaskText}
                        onChange={(e) => setNewTaskText(e.target.value)}
                        className="gtasks-main-input"
                    />
                </div>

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
                    displayedTasks.map(task => {
                        return (
                            <div
                                key={task.id}
                                className={`gtasks-item-card ${task.done ? 'done' : ''}`}
                            >
                                <div className="gtasks-item-main">
                                    <div className="gtasks-checkbox-label">
                                        <span
                                            className="gtasks-checkbox"
                                            onClick={() => toggleTaskDone(task.id)}
                                        >
                                            {task.done && <Check size={11} />}
                                        </span>

                                        <span className={`gtasks-text ${task.done ? 'completed' : ''}`}>
                                            <span
                                                style={{
                                                    fontSize: '10.5px',
                                                    fontWeight: '800',
                                                    color: 'var(--text-muted)',
                                                    marginRight: '6px',
                                                    background: 'var(--bg-subtle)',
                                                    padding: '1px 6px',
                                                    borderRadius: '4px',
                                                    border: '1px solid var(--border-light)'
                                                }}
                                            >
                                                {task.category || 'Routine'}
                                            </span>
                                            {task.text}
                                        </span>
                                    </div>

                                    <div className="gtasks-item-controls">
                                        <button
                                            type="button"
                                            className="gtasks-delete-btn gtasks-hover-trash"
                                            onClick={() => deleteTask(task.id)}
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
});

export default GoogleTasksManager;