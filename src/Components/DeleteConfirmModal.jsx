import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import './DeleteConfirmModal.css';

export default function DeleteConfirmModal({
    isOpen,
    title = 'Delete Task',
    message = 'Are you sure you want to delete this item? This action cannot be undone.',
    onConfirm,
    onClose
}) {
    if (!isOpen) return null;

    return (
        <div className="fullscreen-blur-overlay animate-fade" onClick={onClose}>
            <div className="delete-modal-card animate-modal" onClick={(e) => e.stopPropagation()}>
                <div className="delete-modal-header">
                    <div className="delete-modal-icon-wrap">
                        <AlertTriangle size={20} />
                    </div>
                    <h3>{title}</h3>
                    <button type="button" className="fab-close-btn" onClick={onClose}>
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
                        Yes, Delete
                    </button>
                </div>
            </div>
        </div>
    );
}