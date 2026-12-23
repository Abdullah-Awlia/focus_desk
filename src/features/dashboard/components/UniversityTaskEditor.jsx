import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CalendarDays, Check, ChevronDown, X } from 'lucide-react';
import PickerMenu from '../../../components/shared/PickerMenu';
import MiniCalendarPicker from '../MiniCalendarPicker';
import { formatDisplayDate, toIsoDayKey, toStartOfDay } from '../../../utils/dates';
import './UniversityTaskEditor.css';

export default function UniversityTaskEditor({
    task,
    draft,
    setDraft,
    subjects,
    natures,
    priorities,
    computeDynamicPriority,
    onSave,
    onCancel,
    titleRef
}) {
    const subjectOptions = subjects.includes(draft.subject)
        ? subjects
        : [draft.subject, ...subjects];
    const natureOptions = natures.some((nature) => nature.value === draft.badge)
        ? natures
        : [{ value: draft.badge, label: draft.badge }, ...natures];
    const priorityOptions = priorities.some((priority) => priority.value === draft.priority)
        ? priorities
        : [{ value: draft.priority, label: draft.priority }, ...priorities];
    const dateValue = toIsoDayKey(toStartOfDay(draft.date)) || toIsoDayKey(new Date());
    const isAutoPriority = !draft.priorityLocked;
    const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
    const localTitleRef = useRef(null);
    const activeTitleRef = titleRef || localTitleRef;
    const datePickerRef = useRef(null);
    const dateTriggerRef = useRef(null);
    const selectedPriorityLabel = priorities.find((item) => item.value === draft.priority)?.label || draft.priority;

    useLayoutEffect(() => {
        const input = activeTitleRef.current;
        if (!input) return;
        input.focus();
        const end = input.value.length;
        input.setSelectionRange(end, end);
    }, []);

    useEffect(() => {
        if (!isDatePickerOpen) return undefined;

        const handleDatePickerDismiss = (event) => {
            if (event.type === 'keydown' && event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                setIsDatePickerOpen(false);
                dateTriggerRef.current?.focus();
                return;
            }
            if (event.type === 'pointerdown' && !datePickerRef.current?.contains(event.target)) {
                setIsDatePickerOpen(false);
            }
        };

        document.addEventListener('pointerdown', handleDatePickerDismiss);
        document.addEventListener('keydown', handleDatePickerDismiss);
        return () => {
            document.removeEventListener('pointerdown', handleDatePickerDismiss);
            document.removeEventListener('keydown', handleDatePickerDismiss);
        };
    }, [isDatePickerOpen]);

    const updateDate = (date) => {
        setDraft((current) => ({
            ...current,
            date,
            priority: current.priorityLocked
                ? current.priority
                : computeDynamicPriority({ date }, priorities)
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        if (draft.title.trim()) onSave(task.id);
    };

    return (
        <form
            className="task-inline-editor"
            onSubmit={handleSubmit}
            onKeyDown={(event) => {
                if (event.key === 'Escape') {
                    event.preventDefault();
                    event.stopPropagation();
                    onCancel();
                }
            }}
            aria-label={`Edit ${task.title}`}
        >
            <label className="task-edit-field task-edit-title">
                <span>Task title</span>
                <input
                    ref={activeTitleRef}
                    required
                    autoFocus
                    type="text"
                    value={draft.title}
                    onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                />
            </label>

            <div className="task-edit-fields">
                <div className="task-edit-field">
                    <PickerMenu
                        label="Subject"
                        value={draft.subject}
                        options={subjectOptions.map((subject) => ({ value: subject, label: subject }))}
                        onChange={(subject) => setDraft((current) => ({ ...current, subject }))}
                    />
                </div>

                <div className="task-edit-field">
                    <PickerMenu
                        label="Task type"
                        value={draft.badge}
                        options={natureOptions.map((nature) => ({ value: nature.value, label: nature.label }))}
                        onChange={(badge) => setDraft((current) => ({ ...current, badge }))}
                    />
                </div>

                <div className="task-edit-field task-edit-date-field" ref={datePickerRef}>
                    <button
                        ref={dateTriggerRef}
                        type="button"
                        className="task-edit-date-trigger"
                        aria-haspopup="dialog"
                        aria-expanded={isDatePickerOpen}
                        aria-label={`Due date: ${formatDisplayDate(toStartOfDay(dateValue))}`}
                        onClick={() => setIsDatePickerOpen((open) => !open)}
                    >
                        <CalendarDays size={13} />
                        <span>{formatDisplayDate(toStartOfDay(dateValue))}</span>
                        <ChevronDown size={12} />
                    </button>
                    {isDatePickerOpen && (
                        <MiniCalendarPicker
                            selectedDateStr={dateValue}
                            onSelectDate={updateDate}
                            anchorRef={datePickerRef}
                            onClose={() => {
                                setIsDatePickerOpen(false);
                                dateTriggerRef.current?.focus();
                            }}
                        />
                    )}
                </div>

                <div className="task-edit-field">
                    <PickerMenu
                        label="Priority"
                        value={isAutoPriority ? 'auto' : draft.priority}
                        options={[
                            { value: 'auto', label: `Automatic · ${selectedPriorityLabel}` },
                            ...priorityOptions.map((priority) => ({
                                value: priority.value,
                                label: `${priority.label} · Manual`
                            }))
                        ]}
                        onChange={(value) => {
                            setDraft((current) => value === 'auto'
                                ? {
                                    ...current,
                                    priority: computeDynamicPriority({ date: current.date }, priorities),
                                    priorityLocked: false
                                }
                                : { ...current, priority: value, priorityLocked: true });
                        }}
                    />
                </div>
            </div>

            <div className="task-edit-footer">
                <span className="task-edit-hint">Enter saves · Esc cancels</span>
                <div className="task-edit-actions">
                    <button type="button" className="task-edit-cancel" onClick={onCancel}>
                        <X size={14} /> Cancel
                    </button>
                    <button type="submit" className="task-edit-save" disabled={!draft.title.trim()}>
                        <Check size={14} /> Save
                    </button>
                </div>
            </div>
        </form>
    );
}
