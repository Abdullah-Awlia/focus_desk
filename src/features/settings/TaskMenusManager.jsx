import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import './TaskMenusManager.css';

export default function TaskMenusManager({
    uniSubjects,
    setUniSubjects,
    uniNatures,
    setUniNatures,
    uniPriorities,
    setUniPriorities,
    routineCategories,
    setRoutineCategories
}) {
    const [tab, setTab] = useState('university');
    const [newSubject, setNewSubject] = useState('');
    const [newNature, setNewNature] = useState('');
    const [newPriority, setNewPriority] = useState('');
    const [newCategory, setNewCategory] = useState('');

    const addSubject = (e) => {
        e.preventDefault();
        const trimmed = newSubject.trim();
        if (!trimmed || uniSubjects.some((subject) => subject.toLowerCase() === trimmed.toLowerCase())) return;
        setUniSubjects((prev) => [...prev, trimmed]);
        setNewSubject('');
    };

    const addNature = (e) => {
        e.preventDefault();
        const trimmed = newNature.trim();
        const slug = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (!slug || uniNatures.some((n) => n.value === slug)) return;
        setUniNatures((prev) => [...prev, { label: trimmed, value: slug, iconName: 'custom' }]);
        setNewNature('');
    };

    const addPriority = (e) => {
        e.preventDefault();
        const trimmed = newPriority.trim();
        const slug = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (!slug || uniPriorities.some((p) => p.value === slug)) return;
        setUniPriorities((prev) => [...prev, { label: trimmed, value: slug }]);
        setNewPriority('');
    };

    const addCategory = (e) => {
        e.preventDefault();
        const trimmed = newCategory.trim();
        if (!trimmed || routineCategories.some((category) => category.toLowerCase() === trimmed.toLowerCase())) return;
        setRoutineCategories((prev) => [...prev, trimmed]);
        setNewCategory('');
    };

    return (
        <div className="task-menus-manager animate-soft-reveal" role="region" aria-label="Task Menus Manager">
            <div className="task-menus-manager-header">
                <div className="task-menus-tabs">
                    <button
                        type="button"
                        className={`task-menus-tab ${tab === 'university' ? 'active' : ''}`}
                        onClick={() => setTab('university')}
                    >
                        University Task Menus
                    </button>
                    <button
                        type="button"
                        className={`task-menus-tab ${tab === 'routine' ? 'active' : ''}`}
                        onClick={() => setTab('routine')}
                    >
                        Daily Task Categories
                    </button>
                </div>
            </div>

            {tab === 'university' ? (
                <div className="task-menus-grid">
                    <div className="task-menus-section">
                        <div className="task-menus-section-title">Subjects</div>
                        <form onSubmit={addSubject} className="task-menus-add-form">
                            <input
                                type="text"
                                placeholder="New subject name..."
                                aria-label="New subject name"
                                value={newSubject}
                                onChange={(e) => setNewSubject(e.target.value)}
                                className="task-menus-input"
                            />
                            <button type="submit" className="task-menus-add-btn">
                                <Plus size={12} /> Add Subject
                            </button>
                        </form>
                        <div className="task-menus-chip-list">
                            {uniSubjects.map((sub) => (
                                <span key={sub} className="task-menus-chip">
                                    <span>{sub}</span>
                                    {uniSubjects.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => setUniSubjects((prev) => prev.filter((s) => s !== sub))}
                                            className="task-menus-chip-remove"
                                            aria-label={`Remove ${sub}`}
                                        >
                                            <X size={10} />
                                        </button>
                                    )}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="task-menus-section">
                        <div className="task-menus-section-title">Task Types</div>
                        <form onSubmit={addNature} className="task-menus-add-form">
                            <input
                                type="text"
                                placeholder="New task type..."
                                aria-label="New task type"
                                value={newNature}
                                onChange={(e) => setNewNature(e.target.value)}
                                className="task-menus-input"
                            />
                            <button type="submit" className="task-menus-add-btn">
                                <Plus size={12} /> Add Type
                            </button>
                        </form>
                        <div className="task-menus-chip-list">
                            {uniNatures.map((nat) => (
                                <span key={nat.value} className="task-menus-chip">
                                    <span>{nat.label}</span>
                                    {uniNatures.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => setUniNatures((prev) => prev.filter((n) => n.value !== nat.value))}
                                            className="task-menus-chip-remove"
                                            aria-label={`Remove ${nat.label}`}
                                        >
                                            <X size={10} />
                                        </button>
                                    )}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="task-menus-section">
                        <div className="task-menus-section-title">Priorities</div>
                        <form onSubmit={addPriority} className="task-menus-add-form">
                            <input
                                type="text"
                                placeholder="New priority level..."
                                aria-label="New priority level"
                                value={newPriority}
                                onChange={(e) => setNewPriority(e.target.value)}
                                className="task-menus-input"
                            />
                            <button type="submit" className="task-menus-add-btn">
                                <Plus size={12} /> Add Priority
                            </button>
                        </form>
                        <div className="task-menus-chip-list">
                            {uniPriorities.map((prio) => (
                                <span key={prio.value} className="task-menus-chip">
                                    <span>{prio.label}</span>
                                    {uniPriorities.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => setUniPriorities((prev) => prev.filter((p) => p.value !== prio.value))}
                                            className="task-menus-chip-remove"
                                            aria-label={`Remove ${prio.label}`}
                                        >
                                            <X size={10} />
                                        </button>
                                    )}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="task-menus-section">
                    <div className="task-menus-section-title">Daily Task Categories</div>
                    <form onSubmit={addCategory} className="task-menus-add-form">
                        <input
                            type="text"
                            placeholder="New routine category..."
                            aria-label="New daily task category"
                            value={newCategory}
                            onChange={(e) => setNewCategory(e.target.value)}
                            className="task-menus-input"
                        />
                        <button type="submit" className="task-menus-add-btn">
                            <Plus size={12} /> Add Category
                        </button>
                    </form>
                    <div className="task-menus-chip-list">
                        {routineCategories.map((cat) => (
                            <span key={cat} className="task-menus-chip">
                                <span>{cat}</span>
                                {routineCategories.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => setRoutineCategories((prev) => prev.filter((c) => c !== cat))}
                                        className="task-menus-chip-remove"
                                        aria-label={`Remove ${cat}`}
                                    >
                                        <X size={10} />
                                    </button>
                                )}
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}