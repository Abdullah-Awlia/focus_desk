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
    const [renderBackdrop, setRenderBackdrop] = useState(false);
    const [backdropExiting, setBackdropExiting] = useState(false);
    const [exitingTaskIds, setExitingTaskIds] = useState([]);

    const activeDragging = Boolean(isDraggingTask && !isManuallyClosed);
    const isFullyOpen = Boolean(isOpen || (isDragOver && !isManuallyClosed));
    const isDragPeeking = Boolean(activeDragging && !isFullyOpen);
    const showBackdrop = Boolean(isOpen || activeDragging || isDragOver);

    useEffect(() => {
        if (isDraggingTask) {
            setIsManuallyClosed(false);
        } else {
            setIsDragOver(false);
        }
    }, [isDraggingTask]);

    useEffect(() => {
        if (isOpen) {
            setIsManuallyClosed(false);
        }
    }, [isOpen]);

    useEffect(() => {
        if (showBackdrop) {
            setRenderBackdrop(true);
            setBackdropExiting(false);
            return;
        }
        if (renderBackdrop) {
            setBackdropExiting(true);
            const timer = setTimeout(() => {
                setRenderBackdrop(false);
                setBackdropExiting(false);
            }, 200);
            return () => clearTimeout(timer);
        }
    }, [showBackdrop, renderBackdrop]);

    const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');

    const handleDragOver = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (!isDragOver) setIsDragOver(true);
    };

    const handleDragEnter = (e) => {
        e.preventDefault();
        setIsManuallyClosed(false);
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
        setIsOpen(false);
        setIsManuallyClosed(true);
    };

    const animateTaskRemoval = (idsToRemove, onComplete) => {
        setExitingTaskIds((prev) => Array.from(new Set([...prev, ...idsToRemove])));
        setTimeout(() => {
            onComplete();
            setExitingTaskIds((prev) => prev.filter((id) => !idsToRemove.includes(id)));
        }, 200);
    };

    const handleRestoreTask = (taskToRestore) => {
        animateTaskRemoval([taskToRestore.id], () => {
            const updatedCompleted = completedTasks.filter((t) => t.id !== taskToRestore.id);
            const updatedActive = [taskToRestore, ...tasks];

            setCompletedTasks(updatedCompleted);
            setTasks(updatedActive);

            localStorage.setItem('bs_cs_completed_tasks', JSON.stringify(updatedCompleted));
            localStorage.setItem('bs_cs_tasks', JSON.stringify(updatedActive));
        });
    };

    const handleDeletePermanent = (id) => {
        animateTaskRemoval([id], () => {
            const updatedCompleted = completedTasks.filter((t) => t.id !== id);
            setCompletedTasks(updatedCompleted);
            localStorage.setItem('bs_cs_completed_tasks', JSON.stringify(updatedCompleted));
        });
    };

    const handleClearBasket = () => {
        if (completedTasks.length === 0) return;
        const allIds = completedTasks.map((t) => t.id);
        animateTaskRemoval(allIds, () => {
            setCompletedTasks([]);
            localStorage.removeItem('bs_cs_completed_tasks');
        });
    };

    const handleCloseDrawer = () => {
        setIsOpen(false);
        setIsDragOver(false);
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

    return (
        <>
            {renderBackdrop && (
                <div
                    className={`done-drawer-backdrop ${backdropExiting ? 'is-unmounting' : 'is-mounting'}`}
                    onClick={handleCloseDrawer}
                />
            )}

            <div
                className={`done-basket-drawer ${isFullyOpen ? 'open fully-expanded' : ''} ${isDragPeeking ? 'peeking-drag' : ''} ${isDragOver ? 'drag-over' : ''}`}
                onDragOver={handleDragOver}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="done-drawer-peek-bar" onClick={handleToggleDrawer}>
                    <div className="peek-content">
                        <Archive size={16} className="basket-icon" />
                        <span className="peek-text">
                            {isDragOver && !isManuallyClosed
                                ? 'Drop Task Here to Complete & Open!'
                                : `Done Basket (${completedTasks.length})`}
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
                                <button type="button" className="clear-basket-btn" onClick={handleClearBasket}>
                                    Clear Basket
                                </button>
                            )}
                            <button type="button" className="drawer-close-circle" onClick={handleCloseDrawer}>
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
                                {completedTasks.map((task) => {
                                    const isExiting = exitingTaskIds.includes(task.id);
                                    return (
                                        <div
                                            key={task.id}
                                            className={`completed-task-card ${isExiting ? 'is-unmounting' : 'is-mounting'}`}
                                        >
                                            <div className="completed-card-top">
                                                <span className={`badge-pill badge-${task.badge}`}>
                                                    {capitalize(task.badge)}
                                                </span>
                                                <div className="completed-card-btns">
                                                    <button
                                                        type="button"
                                                        className="restore-task-btn"
                                                        onClick={() => handleRestoreTask(task)}
                                                        title="Restore task to dashboard"
                                                    >
                                                        <RotateCcw size={12} /> Restore
                                                    </button>
                                                    <button
                                                        type="button"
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
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}