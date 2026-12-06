import React, { useState, useEffect } from 'react';
import { Plus, ListPlus } from 'lucide-react';
import './FloatingActionButton.css';

export default function FloatingActionButton({ isModalOpen, modalMode, onOpenModal }) {
    const [timedExpand, setTimedExpand] = useState(true);

    // Expand for 5 seconds on refresh, then collapse back to hover-only
    useEffect(() => {
        const timer = setTimeout(() => {
            setTimedExpand(false);
        }, 5000);

        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="fab-dock-container">
            {/* Create Daily Task Pill */}
            <button
                type="button"
                className={`fab-pill-btn fab-secondary ${timedExpand ? 'intro-reveal' : ''} ${isModalOpen && modalMode === 'routine' ? 'active' : ''}`}
                onClick={() => onOpenModal && onOpenModal('routine')}
                aria-label="Create Daily Task"
            >
                <span className="fab-pill-label">Create Daily Task</span>
                <span className="fab-icon-wrap">
                    <ListPlus size={20} />
                </span>
            </button>

            {/* Create Task FAB Pill */}
            <button
                type="button"
                className={`fab-pill-btn fab-primary ${timedExpand ? 'intro-reveal' : ''} ${isModalOpen && modalMode === 'university' ? 'active' : ''}`}
                onClick={() => onOpenModal && onOpenModal('university')}
                aria-label="Create Task"
            >
                <span className="fab-pill-label">Create University Task</span>
                <span className="fab-icon-wrap">
                    <Plus size={22} />
                </span>
            </button>
        </div>
    );
}