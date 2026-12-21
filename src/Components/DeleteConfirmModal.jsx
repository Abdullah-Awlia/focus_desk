import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import './DeleteConfirmModal.css';

export default function DeleteConfirmModal({
    isOpen,
    title = 'Delete Task',
    message = 'Delete this item?',
    onConfirm,
    onClose
}) {
    // 'delete' or 'cancel' — starts on 'delete' so Enter confirms immediately
    const [focusedChoice, setFocusedChoice] = useState('delete');
    const cancelBtnRef = useRef(null);
    const confirmBtnRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return;
        setFocusedChoice('delete');
        const rafId = requestAnimationFrame(() => {
            confirmBtnRef.current?.focus();
        });
        return () => cancelAnimationFrame(rafId);
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        const focusChoice = (choice) => {
            setFocusedChoice(choice);
            if (choice === 'cancel') {
                cancelBtnRef.current?.focus();
            } else {
                confirmBtnRef.current?.focus();
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
                return;
            }

            if (
                e.key === 'ArrowLeft' ||
                e.key === 'ArrowRight' ||
                e.key === 'ArrowUp' ||
                e.key === 'ArrowDown'
            ) {
                e.preventDefault();
                e.stopPropagation();

                const activeEl = document.activeElement;
                let current = focusedChoice;
                if (activeEl === cancelBtnRef.current) current = 'cancel';
                else if (activeEl === confirmBtnRef.current) current = 'delete';

                focusChoice(current === 'delete' ? 'cancel' : 'delete');
                return;
            }

            if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
                const activeEl = document.activeElement;
                if (activeEl === cancelBtnRef.current) {
                    e.preventDefault();
                    e.stopPropagation();
                    onClose();
                    return;
                }
                if (activeEl === confirmBtnRef.current || focusedChoice === 'delete') {
                    e.preventDefault();
                    e.stopPropagation();
                    if (typeof onConfirm === 'function') {
                        onConfirm();
                    }
                    onClose();
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown, true);
        return () => document.removeEventListener('keydown', handleKeyDown, true);
    }, [isOpen, focusedChoice, onConfirm, onClose]);

    if (!isOpen) return null;

    const handleConfirmDelete = () => {
        if (typeof onConfirm === 'function') {
            onConfirm();
        }
        onClose();
    };

    return (
        <div
            className="delete-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            onClick={onClose}
        >
            <div className="delete-modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="delete-modal-header">
                    <div className="delete-modal-icon-wrap" aria-hidden="true">
                        <AlertTriangle size={18} strokeWidth={2.2} />
                    </div>
                    <div className="delete-modal-title-group">
                        <h3 id="delete-modal-title">{title}</h3>
                        <span className="delete-modal-subtitle">This action cannot be undone</span>
                    </div>
                    <button
                        type="button"
                        className="delete-modal-close-btn"
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        <X size={15} />
                    </button>
                </div>

                <p className="delete-modal-message">{message}</p>

                <div className="delete-modal-actions" role="group" aria-label="Confirmation actions">
                    <button
                        ref={cancelBtnRef}
                        type="button"
                        className={`delete-btn-cancel ${focusedChoice === 'cancel' ? 'is-arrow-selected' : ''}`}
                        onMouseEnter={() => setFocusedChoice('cancel')}
                        onFocus={() => setFocusedChoice('cancel')}
                        onClick={onClose}
                    >
                        Cancel
                    </button>
                    <button
                        ref={confirmBtnRef}
                        type="button"
                        className={`delete-btn-confirm ${focusedChoice === 'delete' ? 'is-arrow-selected' : ''}`}
                        onMouseEnter={() => setFocusedChoice('delete')}
                        onFocus={() => setFocusedChoice('delete')}
                        onClick={handleConfirmDelete}
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
}