import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';

export default function TaxonomyManagerDrawer({
    uniSubjects,
    setUniSubjects,
    uniNatures,
    setUniNatures,
    uniPriorities,
    setUniPriorities,
    routineCategories,
    setRoutineCategories,
    onClose
}) {
    const [tab, setTab] = useState('university');
    const [newSubject, setNewSubject] = useState('');
    const [newNature, setNewNature] = useState('');
    const [newPriority, setNewPriority] = useState('');
    const [newCategory, setNewCategory] = useState('');

    const addSubject = (e) => {
        e.preventDefault();
        const trimmed = newSubject.trim();
        if (!trimmed || uniSubjects.includes(trimmed)) return;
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
        if (!trimmed || routineCategories.includes(trimmed)) return;
        setRoutineCategories((prev) => [...prev, trimmed]);
        setNewCategory('');
    };

    return (
        <div className="taxonomy-manager-drawer animate-soft-reveal" role="region" aria-label="Subjects and Tags Manager">
            <div className="taxonomy-drawer-top">
                <div className="taxonomy-subtabs">
                    <button
                        type="button"
                        className={`taxonomy-subtab ${tab === 'university' ? 'active' : ''}`}
                        onClick={() => setTab('university')}
                    >
                        Subjects, Types &amp; Priorities
                    </button>
                    <button
                        type="button"
                        className={`taxonomy-subtab ${tab === 'routine' ? 'active' : ''}`}
                        onClick={() => setTab('routine')}
                    >
                        Routine Categories
                    </button>
                </div>
                <button
                    type="button"
                    className="taxonomy-close-btn"
                    onClick={onClose}
                    aria-label="Close subjects and tags editor"
                >
                    <X size={13} />
                </button>
            </div>

            {tab === 'university' ? (
                <div className="taxonomy-grid-3col">
                    <div className="taxonomy-section">
                        <div className="taxonomy-section-title">Subjects</div>
                        <form onSubmit={addSubject} className="taxonomy-add-form">
                            <input
                                type="text"
                                placeholder="New subject name..."
                                value={newSubject}
                                onChange={(e) => setNewSubject(e.target.value)}
                                className="taxonomy-input"
                            />
                            <button type="submit" className="taxonomy-add-btn">
                                <Plus size={12} /> Add Subject
                            </button>
                        </form>
                        <div className="taxonomy-chip-list">
                            {uniSubjects.map((sub) => (
                                <span key={sub} className="taxonomy-chip">
                                    <span>{sub}</span>
                                    {uniSubjects.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => setUniSubjects((prev) => prev.filter((s) => s !== sub))}
                                            className="taxonomy-chip-remove"
                                            aria-label={`Remove ${sub}`}
                                        >
                                            <X size={10} />
                                        </button>
                                    )}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="taxonomy-section">
                        <div className="taxonomy-section-title">Task Types</div>
                        <form onSubmit={addNature} className="taxonomy-add-form">
                            <input
                                type="text"
                                placeholder="New task type..."
                                value={newNature}
                                onChange={(e) => setNewNature(e.target.value)}
                                className="taxonomy-input"
                            />
                            <button type="submit" className="taxonomy-add-btn">
                                <Plus size={12} /> Add Type
                            </button>
                        </form>
                        <div className="taxonomy-chip-list">
                            {uniNatures.map((nat) => (
                                <span key={nat.value} className="taxonomy-chip">
                                    <span>{nat.label}</span>
                                    {uniNatures.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => setUniNatures((prev) => prev.filter((n) => n.value !== nat.value))}
                                            className="taxonomy-chip-remove"
                                            aria-label={`Remove ${nat.label}`}
                                        >
                                            <X size={10} />
                                        </button>
                                    )}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="taxonomy-section">
                        <div className="taxonomy-section-title">Priorities</div>
                        <form onSubmit={addPriority} className="taxonomy-add-form">
                            <input
                                type="text"
                                placeholder="New priority level..."
                                value={newPriority}
                                onChange={(e) => setNewPriority(e.target.value)}
                                className="taxonomy-input"
                            />
                            <button type="submit" className="taxonomy-add-btn">
                                <Plus size={12} /> Add Priority
                            </button>
                        </form>
                        <div className="taxonomy-chip-list">
                            {uniPriorities.map((prio) => (
                                <span key={prio.value} className="taxonomy-chip">
                                    <span>{prio.label}</span>
                                    {uniPriorities.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => setUniPriorities((prev) => prev.filter((p) => p.value !== prio.value))}
                                            className="taxonomy-chip-remove"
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
                <div className="taxonomy-section">
                    <div className="taxonomy-section-title">Routine Categories</div>
                    <form onSubmit={addCategory} className="taxonomy-add-form">
                        <input
                            type="text"
                            placeholder="New routine category..."
                            value={newCategory}
                            onChange={(e) => setNewCategory(e.target.value)}
                            className="taxonomy-input"
                        />
                        <button type="submit" className="taxonomy-add-btn">
                            <Plus size={12} /> Add Category
                        </button>
                    </form>
                    <div className="taxonomy-chip-list">
                        {routineCategories.map((cat) => (
                            <span key={cat} className="taxonomy-chip">
                                <span>{cat}</span>
                                {routineCategories.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => setRoutineCategories((prev) => prev.filter((c) => c !== cat))}
                                        className="taxonomy-chip-remove"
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