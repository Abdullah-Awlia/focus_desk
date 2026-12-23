import React, { useState, useEffect, forwardRef, useImperativeHandle, useRef, useCallback } from 'react';
import {
    Plus,
    Check,
    Copy,
    Edit3,
    Trash2,
    ListTodo,
    CornerDownRight
} from 'lucide-react';
import './GoogleTasksManager.css';
import PickerMenu from '../../../components/shared/PickerMenu';
import MoreActionsMenu from '../../../components/shared/MoreActionsMenu';
import {
    DEFAULT_ROUTINE_CATEGORIES,
    duplicateRoutineTask,
    isRoutineTaskDone,
    toggleRoutineTaskDone
} from '../taskModel';
import { readArray, STORAGE_KEYS, subscribeStorage } from '../../../utils/focusStorage';

const readRoutineCategories = () => {
    const saved = readArray(STORAGE_KEYS.ROUTINE_CATEGORIES, DEFAULT_ROUTINE_CATEGORIES);
    return saved.length > 0 ? saved : DEFAULT_ROUTINE_CATEGORIES;
};

const GoogleTasksManager = forwardRef(({
    routineTasks,
    setRoutineTasks,
    triggerDeleteConfirmation
}, ref) => {
    const [newTaskText, setNewTaskText] = useState('');
    const [selectedDate] = useState(() =>
        new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    );

    const [categories, setCategories] = useState(readRoutineCategories);
    const [selectedCategory, setSelectedCategory] = useState(() => categories[0]);

    const [editingTaskId, setEditingTaskId] = useState(null);
    const [editDraft, setEditDraft] = useState({ text: '', category: '' });

    const [activeSubtaskInputId, setActiveSubtaskInputId] = useState(null);
    const [subtaskDrafts, setSubtaskDrafts] = useState({});

    const inputRef = useRef(null);
    const editTitleRef = useRef(null);

    useEffect(() => {
        if (editingTaskId === null) return;
        const input = editTitleRef.current;
        if (!input) return;
        input.focus();
        const end = input.value.length;
        input.setSelectionRange(end, end);
    }, [editingTaskId]);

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
        return subscribeStorage(STORAGE_KEYS.ROUTINE_CATEGORIES, syncCategoriesFromStorage);
    }, [syncCategoriesFromStorage]);

    const updateTasks = (updated) => {
        setRoutineTasks(updated);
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
        const updated = routineTasks.map((task) =>
            task.id === id ? toggleRoutineTaskDone(task) : task
        );
        updateTasks(updated);
    };

    const duplicateTask = (task) => {
        updateTasks([duplicateRoutineTask(task), ...routineTasks]);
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
            const nextSubs = (t.subtasks || []).map((subtask) =>
                subtask.id === subtaskId ? toggleRoutineTaskDone(subtask) : subtask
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

    const startEditingTask = (task) => {
        setEditingTaskId(task.id);
        setEditDraft({ text: task.text || '', category: task.category || categories[0] });
    };

    const cancelEditingTask = () => {
        setEditingTaskId(null);
        setEditDraft({ text: '', category: '' });
    };

    const saveEditingTask = (event, taskId) => {
        event.preventDefault();
        const text = editDraft.text.trim();
        if (!text) return;

        updateTasks(routineTasks.map((task) =>
            task.id === taskId
                ? { ...task, text, category: editDraft.category || task.category || categories[0] }
                : task
        ));
        cancelEditingTask();
    };

    const displayedTasks = routineTasks;

    return (
        <div className="google-tasks-container">
            <div className="gtasks-header">
                <div className="gtasks-title-group">
                    <ListTodo size={13} />
                    <h3>Daily Tasks</h3>
                </div>
            </div>

            <form onSubmit={handleAddTask} className="gtasks-add-form">
                <div className="gtasks-input-wrapper">
                    <PickerMenu
                        label="Category"
                        value={selectedCategory}
                        ariaLabel="New daily task category"
                        options={categories.map((category) => ({
                            value: category,
                            label: category
                        }))}
                        onChange={(category) => {
                            setSelectedCategory(category);
                            requestAnimationFrame(() => inputRef.current?.focus());
                        }}
                        className="gtasks-category-picker"
                    />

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
                        const isDone = isRoutineTaskDone(task);

                        return (
                            <div
                                key={task.id}
                                className={`gtasks-item-card ${isDone ? 'done' : ''} ${editingTaskId === task.id ? 'is-editing' : ''}`}
                                role="group"
                                tabIndex={editingTaskId === task.id ? -1 : 0}
                                aria-label={`Daily task: ${task.text}`}
                                aria-keyshortcuts="E"
                                onKeyDown={(event) => {
                                    if (
                                        event.target === event.currentTarget &&
                                        event.key.toLowerCase() === 'e' &&
                                        !event.altKey &&
                                        !event.ctrlKey &&
                                        !event.metaKey
                                    ) {
                                        event.preventDefault();
                                        startEditingTask(task);
                                    }
                                }}
                            >
                                {editingTaskId === task.id ? (
                                    <form
                                        className="gtasks-edit-form"
                                        onSubmit={(event) => saveEditingTask(event, task.id)}
                                        onKeyDown={(event) => {
                                            if (event.key === 'Escape') {
                                                event.preventDefault();
                                                event.stopPropagation();
                                                cancelEditingTask();
                                            }
                                        }}
                                    >
                                        <div className="gtasks-item-main gtasks-edit-main">
                                            <span className="gtasks-checkbox" aria-hidden="true">
                                                {isDone && <Check size={10} />}
                                            </span>
                                            <input
                                                autoFocus
                                                required
                                                ref={editTitleRef}
                                                className="gtasks-edit-title-input"
                                                value={editDraft.text}
                                                onChange={(event) => setEditDraft((current) => ({
                                                    ...current,
                                                    text: event.target.value
                                                }))}
                                                aria-label="Daily task title"
                                            />
                                            <PickerMenu
                                                label="Category"
                                                value={editDraft.category}
                                                ariaLabel="Daily task category"
                                                options={categories.map((category) => ({
                                                    value: category,
                                                    label: category
                                                }))}
                                                onChange={(category) => setEditDraft((current) => ({
                                                    ...current,
                                                    category
                                                }))}
                                                className="gtasks-edit-category-picker"
                                            />
                                        </div>
                                        <div className="gtasks-edit-actions">
                                            <button type="button" onClick={cancelEditingTask}>Cancel · Esc</button>
                                            <button type="submit" disabled={!editDraft.text.trim()}>
                                                <Check size={12} /> Save · Enter
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <>
                                        <div className="gtasks-item-main">
                                            <button
                                                type="button"
                                                className="gtasks-checkbox-label"
                                                onClick={() => toggleTaskDone(task.id)}
                                                aria-pressed={isDone}
                                                aria-label={`${isDone ? 'Reopen' : 'Complete'} ${task.text}`}
                                            >
                                                <span className="gtasks-checkbox">
                                                    {isDone && <Check size={10} />}
                                                </span>
                                                <span className={`gtasks-text ${isDone ? 'completed' : ''}`}>
                                                    <span className="gtasks-category-tag">
                                                        {task.category || 'Routine'}
                                                    </span>
                                                    {task.text}
                                                </span>
                                            </button>

                                            <div className="gtasks-item-controls">
                                                <MoreActionsMenu
                                                    label={`Actions for ${task.text}`}
                                                    items={[
                                                        {
                                                            id: 'subtask',
                                                            label: `Add subtask${subtasks.length ? ` · ${subtasks.length}` : ''}`,
                                                            icon: Plus,
                                                            onSelect: () => setActiveSubtaskInputId((previous) =>
                                                                previous === task.id ? null : task.id
                                                            )
                                                        },
                                                        {
                                                            id: 'edit',
                                                            label: 'Edit task',
                                                            icon: Edit3,
                                                            onSelect: () => startEditingTask(task)
                                                        },
                                                        {
                                                            id: 'duplicate',
                                                            label: 'Duplicate task',
                                                            icon: Copy,
                                                            onSelect: () => duplicateTask(task)
                                                        },
                                                        {
                                                            id: 'delete',
                                                            label: 'Delete task',
                                                            icon: Trash2,
                                                            tone: 'is-danger',
                                                            onSelect: () => deleteTask(task.id)
                                                        }
                                                    ]}
                                                />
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
                                                            aria-label={`${sub.done ? 'Reopen' : 'Complete'} ${sub.text}`}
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
                                                            aria-label={`Delete ${sub.text}`}
                                                        >
                                                            <Trash2 size={11} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {isAddingSub && (
                                            <form
                                                onSubmit={(event) => handleAddSubtask(event, task.id)}
                                                className="gtasks-subtask-form"
                                            >
                                                <CornerDownRight size={11} className="gtasks-subtask-arrow" />
                                                <input
                                                    type="text"
                                                    value={subtaskDrafts[task.id] || ''}
                                                    onChange={(event) =>
                                                        setSubtaskDrafts((previous) => ({
                                                            ...previous,
                                                            [task.id]: event.target.value
                                                        }))
                                                    }
                                                    placeholder="Subtask..."
                                                    className="gtasks-subtask-input"
                                                    aria-label={`New subtask for ${task.text}`}
                                                    autoFocus
                                                />
                                                <button type="submit" className="gtasks-subtask-add-btn">
                                                    Add
                                                </button>
                                            </form>
                                        )}
                                    </>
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