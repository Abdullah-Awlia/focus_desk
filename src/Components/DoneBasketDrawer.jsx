import React, { useState, useEffect } from 'react';
import { Archive, CheckCircle2, RotateCcw, Trash2, X } from 'lucide-react';
import './DoneBasketDrawer.css';

export default function DoneBasketDrawer({
    isOpen,
    setIsOpen,
    completedTasks,
    setCompletedTasks,
    tasks,
    setTasks,
    onDropTask,
    isDraggingTask
}) {
    const [isDragOver, setIsDragOver] = useState(false);
    const [isManuallyClosed, setIsManuallyClosed] = useState(false);

    // Whenever a new drag starts, reset manual close so it peeks nicely again
    useEffect(() => {
        if (isDraggingTask) {
            setIsManuallyClosed(false);
        }
    }, [isDraggingTask]);

    const capitalize = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';

    const handleDragOver = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (!isDragOver) setIsDragOver(true);
    };

    const handleDragLeave = (e) => {
        if (e.currentTarget.contains(e.relatedTarget)) return;
        setIsDragOver(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragOver(false);
        const taskIdStr = e.dataTransfer.getData('text/plain');
        if (taskIdStr && onDropTask) {
            onDropTask(Number(taskIdStr));
        }
    };

    const handleRestoreTask = (taskToRestore) => {
        const updatedCompleted = completedTasks.filter(t => t.id !== taskToRestore.id);
        const updatedActive = [taskToRestore, ...tasks];

        setCompletedTasks(updatedCompleted);
        setTasks(updatedActive);

        localStorage.setItem('bs_cs_completed_tasks', JSON.stringify(updatedCompleted));
        localStorage.setItem('bs_cs_tasks', JSON.stringify(updatedActive));
    };

    const handleDeletePermanent = (id) => {
        const updatedCompleted = completedTasks.filter(t => t.id !== id);
        setCompletedTasks(updatedCompleted);
        localStorage.setItem('bs_cs_completed_tasks', JSON.stringify(updatedCompleted));
    };

    const handleClearBasket = () => {
        setCompletedTasks([]);
        localStorage.removeItem('bs_cs_completed_tasks');
    };

    // Closing handlers
    const handleCloseDrawer = () => {
        setIsOpen(false);
        setIsManuallyClosed(true);
    };

    const handleToggleDrawer = () => {
        if (isOpen) {
            handleCloseDrawer();
        } else {
            setIsOpen(true);
            setIsManuallyClosed(false);
        }
    };

    // Determine state (if manually closed by user, override dragging triggers until drag ends)
    const activeDragging = isDraggingTask && !isManuallyClosed;
    const isFullyOpen = isOpen || (isDragOver && !isManuallyClosed);
    const isPeeking = activeDragging && !isOpen && !isDragOver;
    const showBackdrop = isOpen || activeDragging;

    return (
        <>
            {showBackdrop && (
                <div className="done-drawer-backdrop animate-fade" onClick={handleCloseDrawer}></div>
            )}

            <div
                className={`done-basket-drawer ${isFullyOpen ? 'open' : ''} ${isPeeking ? 'peeking' : ''} ${isDragOver && !isManuallyClosed ? 'drag-over' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <div className="done-drawer-peek-bar" onClick={handleToggleDrawer}>
                    <div className="peek-content">
                        <Archive size={16} className="basket-icon" />
                        <span className="peek-text">
                            {isDragOver && !isManuallyClosed ? "Drop Task Here!" : `Done Basket (${completedTasks.length})`}
                        </span>
                        <span className="drag-hint-label">Drag tasks here to mark completed</span>
                    </div>
                </div>

                <div className="done-drawer-body">
                    <div className="done-drawer-header">
                        <div className="drawer-title-group">
                            <CheckCircle2 size={18} className="text-success" />
                            <h3>Completed Tasks Archive</h3>
                        </div>

                        <div className="drawer-actions-right">
                            {completedTasks.length > 0 && (
                                <button className="clear-basket-btn" onClick={handleClearBasket}>
                                    Clear Basket
                                </button>
                            )}
                            <button className="drawer-close-circle" onClick={handleCloseDrawer}>
                                <X size={16} />
                            </button>
                        </div>
                    </div>

                    <div className="completed-items-scroll">
                        {completedTasks.length === 0 ? (
                            <div className="empty-done-state">
                                <Archive size={32} />
                                <p>No completed tasks in the basket yet.</p>
                                <span>Drag any task card onto this basket or mark it as done!</span>
                            </div>
                        ) : (
                            <div className="completed-grid">
                                {completedTasks.map((task) => (
                                    <div key={task.id} className="completed-task-card">
                                        <div className="completed-card-top">
                                            <span className={`badge-pill badge-${task.badge}`}>
                                                {capitalize(task.badge)}
                                            </span>
                                            <div className="completed-card-btns">
                                                <button
                                                    className="restore-task-btn"
                                                    onClick={() => handleRestoreTask(task)}
                                                    title="Restore task to dashboard"
                                                >
                                                    <RotateCcw size={12} /> Restore
                                                </button>
                                                <button
                                                    className="delete-task-perm-btn"
                                                    onClick={() => handleDeletePermanent(task.id)}
                                                    title="Delete permanently"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </div>
                                        <div className="completed-subject-pill">{task.subject}</div>
                                        <div className="completed-task-title">{task.title}</div>
                                        <div className="completed-date-stamp">Completed: {task.completedAt || task.date}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}