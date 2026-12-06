import React, { useState, useRef, useEffect } from 'react';
// 1. Add Presentation to lucide-react imports:
import {
    Plus,
    Filter,
    Check,
    Trash2,
    Edit3,
    GraduationCap,
    HelpCircle,
    RefreshCw,
    ClipboardCheck,
    ListTodo,
    BookOpen,
    Presentation,
    FolderGit2,
    FlaskConical
} from 'lucide-react';
import GoogleTasksManager from './GoogleTasksManager';
import './Dashboard.css';
const natureFilterOptions = [
    { label: 'All Tasks', value: 'All', icon: ListTodo },
    { label: 'Assignment', value: 'assignment', icon: ClipboardCheck },
    { label: 'Quiz', value: 'quiz', icon: HelpCircle },
    { label: 'Revise', value: 'revise', icon: RefreshCw },
    { label: 'Exam', value: 'exam', icon: GraduationCap },
    { label: 'Presentation', value: 'presentation', icon: Presentation },
    { label: 'Project', value: 'project', icon: FolderGit2 },
    { label: 'Lab', value: 'lab', icon: FlaskConical }
];

// Subject list for the subject filter
const subjectFilterOptions = [
    "All Subjects",
    "App. of Info. & Comm. Tech.",
    "Prog Fundamentals",
    "Applied Physics",
    "Functional English",
    "Pak Studies",
    "Islamic Studies"
];

export default function Dashboard({
    tasks,
    setTasks,
    routineTasks,
    setRoutineTasks,
    onMarkDone,
    onOpenUnifiedModal,
    onEditTask,
    routineFocusSignal,
    triggerDeleteConfirmation,
    onDragStart,
    onDragEnd
}) {
    const [filterNature, setFilterNature] = useState('All');
    const [filterSubject, setFilterSubject] = useState('All Subjects');
    const googleTasksRef = useRef(null);

    useEffect(() => {
        if (routineFocusSignal > 0 && googleTasksRef.current) {
            googleTasksRef.current.focusInput();
        }
    }, [routineFocusSignal]);

    // Filter tasks by both Nature and Subject
    const filteredTasks = tasks.filter(task => {
        const matchesNature = filterNature === 'All' || task.badge === filterNature;
        const matchesSubject = filterSubject === 'All Subjects' || task.subject === filterSubject;
        return matchesNature && matchesSubject;
    });

    const capitalize = value =>
        value ? value.charAt(0).toUpperCase() + value.slice(1) : '';

    const handleDeleteTask = (id) => {
        const taskToDelete = tasks.find(task => task.id === id);
        const taskTitle = taskToDelete ? taskToDelete.title : 'this task';

        triggerDeleteConfirmation(
            'Delete University Task',
            `Are you sure you want to delete "${taskTitle}"? This action cannot be undone.`,
            () => {
                const updatedTasks = tasks.filter(task => task.id !== id);
                setTasks(updatedTasks);
                try {
                    localStorage.setItem('bs_cs_tasks', JSON.stringify(updatedTasks));
                } catch (error) {
                    console.error('Could not save tasks:', error);
                }
            }
        );
    };

    const handleDragStart = (event, id) => {
        event.dataTransfer.setData('text/plain', id.toString());
        event.dataTransfer.effectAllowed = 'move';
    };

    const getStoicAccentClass = (badge) => {
        switch (badge) {
            case 'exam': return 'stoic-accent-exam';
            case 'assignment': return 'stoic-accent-assignment';
            case 'quiz': return 'stoic-accent-quiz';
            case 'revise': return 'stoic-accent-revise';
            case 'presentation': return 'stoic-accent-presentation';
            case 'project': return 'stoic-accent-project';
            case 'lab': return 'stoic-accent-lab';
            default: return 'stoic-accent-default';
        }
    };

    return (
        <div className="dashboard-container animate-fade">
            <div className="dashboard-split-fixed">
                <GoogleTasksManager
                    ref={googleTasksRef}
                    routineTasks={routineTasks}
                    setRoutineTasks={setRoutineTasks}
                    triggerDeleteConfirmation={triggerDeleteConfirmation}
                />

                <section className="card tasks-overview-card">
                    <div className="card-header">
                        <h2 style={{ display: "flex", alignItems: "center" }}>
                            <GraduationCap size={16} style={{ marginRight: "6px" }} /> University Tasks &amp; Events</h2>
                        <span>
                            {filteredTasks.length} of {tasks.length} items shown
                        </span>
                    </div>

                    {/* Filter Toolbar for Nature & Subjects */}
                    <div className="filter-toolbar-container">
                        {/* Subject Filter */}
                        <div className="filter-toolbar">
                            <div className="filter-group">
                                {subjectFilterOptions.map(sub => (
                                    <button
                                        key={sub}
                                        className={`filter-pill ${filterSubject === sub ? 'active' : ''}`}
                                        onClick={() => setFilterSubject(sub)}
                                    >
                                        <span>{sub}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                        {/* Nature Filter */}
                        <div className="filter-toolbar">
                            <div className="filter-group">
                                {natureFilterOptions.map(option => {
                                    const FilterIcon = option.icon;
                                    return (
                                        <button
                                            key={option.value}
                                            className={`filter-pill ${filterNature === option.value ? 'active' : ''}`}
                                            onClick={() => setFilterNature(option.value)}
                                        >
                                            <FilterIcon size={13} />
                                            <span>{option.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="tasks-scroll-container">
                        {filteredTasks.length === 0 ? (
                            <div className="empty-tasks-container">
                                <p className="empty-tasks-text">
                                    {tasks.length === 0
                                        ? 'No academic tasks scheduled yet.'
                                        : 'No tasks match your selected filters.'}
                                </p>

                                <button
                                    type="button"
                                    className="empty-add-task-btn"
                                    onClick={() => onOpenUnifiedModal && onOpenUnifiedModal('university')}
                                >
                                    <Plus size={16} />
                                    <span>Create New Task</span>
                                </button>
                            </div>
                        ) : (
                            <div
                                className="tasks-grid-wrapped"
                                style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}
                            >
                                {filteredTasks.map(task => (
                                    <div
                                        key={task.id}
                                        className={`task-item-card stoic-focus-card ${getStoicAccentClass(task.badge)}`}
                                        draggable="true"
                                        onDragStart={event => {
                                            event.dataTransfer.setData('text/plain', task.id.toString());
                                            event.dataTransfer.effectAllowed = 'move';
                                            if (onDragStart) onDragStart(); // Triggers drawer peek
                                        }}
                                        onDragEnd={() => {
                                            if (onDragEnd) onDragEnd(); // Resets drawer peek
                                        }}
                                        title="Drag task into the Done Basket at bottom!"
                                    >
                                        {/* Top Meta Bar */}
                                        <div className="task-item-top">
                                            <span className="task-subject-badge">
                                                {task.subject}
                                            </span>
                                            <span className={`badge-pill badge-${task.badge}`}>
                                                {capitalize(task.badge)}
                                            </span>
                                        </div>

                                        {/* Task Title & Date Content */}
                                        <div className="task-details-box">
                                            <div className="task-title">
                                                {task.title}
                                            </div>
                                            <div className="task-date">
                                                {task.date}
                                            </div>
                                        </div>

                                        {/* Slide-in Hover Action Toolbar */}
                                        <div className="stoic-hover-actions">
                                            <button
                                                className="stoic-action-btn edit-btn"
                                                onClick={() => onEditTask && onEditTask(task)}
                                                title="Edit Task"
                                                aria-label={`Edit ${task.title}`}
                                            >
                                                <Edit3 size={13} />
                                                <span>Edit</span>
                                            </button>

                                            <button
                                                className="stoic-action-btn done-btn"
                                                onClick={() => onMarkDone(task)}
                                                title="Mark Done"
                                                aria-label={`Mark ${task.title} done`}
                                            >
                                                <Check size={13} />
                                                <span>Complete</span>
                                            </button>

                                            <button
                                                className="stoic-action-btn delete-btn"
                                                onClick={() => handleDeleteTask(task.id)}
                                                title="Delete Task"
                                                aria-label={`Delete ${task.title}`}
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}