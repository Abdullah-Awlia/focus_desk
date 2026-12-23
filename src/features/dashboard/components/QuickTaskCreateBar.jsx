import React, { useState, useRef, useEffect } from 'react';
import { Plus, Calendar } from 'lucide-react';
import MiniCalendarPicker from '../MiniCalendarPicker';
import PickerMenu from '../../../components/shared/PickerMenu';
import './UniversityTaskEditor.css';

export default function QuickTaskCreateBar({
    quickTitle,
    setQuickTitle,
    quickSubject,
    setQuickSubject,
    quickBadge,
    setQuickBadge,
    quickDeadline,
    setQuickDeadline,
    quickPriority,
    setQuickPriority,
    quickPriorityManual,
    setQuickPriorityManual,
    uniSubjects,
    uniNatures,
    uniPriorities,
    computeDynamicPriority,
    onCreateTask,
    inputRef
}) {
    const [isDateOpen, setIsDateOpen] = useState(false);
    const localInputRef = useRef(null);
    const activeInputRef = inputRef || localInputRef;
    const datePickerRef = useRef(null);
    const activePriorityLabel =
        uniPriorities.find((p) => p.value === quickPriority)?.label || quickPriority;

    useEffect(() => {
        if (!isDateOpen) return undefined;
        const handleOutsideOrEscape = (e) => {
            if (e.type === 'keydown' && e.key === 'Escape') {
                setIsDateOpen(false);
                return;
            }
            if (
                e.type === 'pointerdown' &&
                datePickerRef.current &&
                !datePickerRef.current.contains(e.target)
            ) {
                setIsDateOpen(false);
            }
        };
        document.addEventListener('pointerdown', handleOutsideOrEscape);
        document.addEventListener('keydown', handleOutsideOrEscape);
        return () => {
            document.removeEventListener('pointerdown', handleOutsideOrEscape);
            document.removeEventListener('keydown', handleOutsideOrEscape);
        };
    }, [isDateOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!quickTitle.trim()) return;
        onCreateTask();
        setIsDateOpen(false);
        activeInputRef.current?.focus();
    };

    return (
        <form onSubmit={handleSubmit} className="uni-quick-create-form">
            <div className="uni-quick-input-shell">
                <PickerMenu
                    className="uni-quick-picker"
                    label="Subject"
                    value={quickSubject}
                    options={uniSubjects.map((subject) => ({ value: subject, label: subject }))}
                    onChange={(subject) => {
                        setQuickSubject(subject);
                        requestAnimationFrame(() => activeInputRef.current?.focus());
                    }}
                />

                <input
                    ref={activeInputRef}
                    type="text"
                    className="uni-quick-input"
                    data-page-main-input="dashboard"
                    placeholder="Type a university task and press Enter..."
                    value={quickTitle}
                    onChange={(e) => setQuickTitle(e.target.value)}
                    aria-keyshortcuts="N Alt+C"
                />

                <div ref={datePickerRef} className="task-edit-date-field uni-quick-date-field">
                    <button
                        type="button"
                        className="task-edit-date-trigger uni-quick-date-trigger"
                        aria-haspopup="dialog"
                        aria-expanded={isDateOpen}
                        onClick={() => setIsDateOpen((isOpen) => !isOpen)}
                    >
                        <Calendar size={11} />
                        <span>{quickDeadline}</span>
                    </button>

                    {isDateOpen && (
                        <MiniCalendarPicker
                            selectedDateStr={quickDeadline}
                            anchorRef={datePickerRef}
                            onSelectDate={(formattedDate) => {
                                setQuickDeadline(formattedDate);
                                if (!quickPriorityManual) {
                                    setQuickPriority(
                                        computeDynamicPriority({ date: formattedDate }, uniPriorities)
                                    );
                                }
                            }}
                            onClose={() => setIsDateOpen(false)}
                        />
                    )}
                </div>

                <PickerMenu
                    className="uni-quick-picker"
                    label="Priority"
                    value={quickPriorityManual ? quickPriority : 'auto'}
                    options={[
                        { value: 'auto', label: `Automatic · ${activePriorityLabel}` },
                        ...uniPriorities.map((priority) => ({
                            value: priority.value,
                            label: `${priority.label} · Manual`
                        }))
                    ]}
                    onChange={(value) => {
                        if (value === 'auto') {
                            setQuickPriorityManual(false);
                            setQuickPriority(computeDynamicPriority({ date: quickDeadline }, uniPriorities));
                            requestAnimationFrame(() => activeInputRef.current?.focus());
                            return;
                        }
                        setQuickPriority(value);
                        setQuickPriorityManual(true);
                        requestAnimationFrame(() => activeInputRef.current?.focus());
                    }}
                />

                <PickerMenu
                    className="uni-quick-picker"
                    label="Task type"
                    value={quickBadge}
                    options={uniNatures.map((nature) => ({
                        value: nature.value,
                        label: nature.label
                    }))}
                    onChange={(badge) => {
                        setQuickBadge(badge);
                        requestAnimationFrame(() => activeInputRef.current?.focus());
                    }}
                />

                {quickTitle.trim() && (
                    <button type="submit" className="uni-quick-submit-btn">
                        <Plus size={14} />
                        <span>Create Task</span>
                    </button>
                )}
            </div>
        </form>
    );
}