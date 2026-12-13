import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import './DeleteConfirmModal.css';

export default function DeleteConfirmModal({
    isOpen,
    title = 'Delete Task',
    message = 'Delete this item?',
    onConfirm,
    onClose
}) {
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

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

                <div className="delete-modal-actions">
                    <button
                        type="button"
                        className="delete-btn-cancel"
                        onClick={onClose}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        className="delete-btn-confirm"
                        onClick={() => {
                            onConfirm();
                            onClose();
                        }}
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
}