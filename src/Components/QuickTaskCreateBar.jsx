import React, { useState, useRef, useEffect } from 'react';
import { Plus, BookOpen, Calendar, Flag, Tag, ChevronDown } from 'lucide-react';
import { MiniCalendarPicker } from './Dashboard';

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
    subjectColorMap,
    shortSubjectLabel,
    computeDynamicPriority,
    onCreateTask,
    inputRef
}) {
    const [openMenu, setOpenMenu] = useState(null);
    const localInputRef = useRef(null);
    const activeInputRef = inputRef || localInputRef;
    const barRef = useRef(null);

    const activeNatureLabel =
        uniNatures.find((n) => n.value === quickBadge)?.label || quickBadge;
    const activePriorityLabel =
        uniPriorities.find((p) => p.value === quickPriority)?.label || quickPriority;

    useEffect(() => {
        if (!openMenu) return;
        const handleOutsideOrEscape = (e) => {
            if (e.type === 'keydown' && e.key === 'Escape') {
                setOpenMenu(null);
                return;
            }
            if (e.type === 'mousedown' && barRef.current && !barRef.current.contains(e.target)) {
                setOpenMenu(null);
            }
        };
        document.addEventListener('mousedown', handleOutsideOrEscape);
        document.addEventListener('keydown', handleOutsideOrEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutsideOrEscape);
            document.removeEventListener('keydown', handleOutsideOrEscape);
        };
    }, [openMenu]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!quickTitle.trim()) return;
        onCreateTask();
        setOpenMenu(null);
        activeInputRef.current?.focus();
    };

    return (
        <form ref={barRef} onSubmit={handleSubmit} className="uni-quick-create-form">
            <div className="uni-quick-input-shell">
                <div className="uni-quick-chip-wrap">
                    <button
                        type="button"
                        className={`uni-quick-chip subject-chip ${openMenu === 'subject' ? 'is-open' : ''}`}
                        onClick={() => setOpenMenu((prev) => (prev === 'subject' ? null : 'subject'))}
                    >
                        <span
                            className="cal-task-dot"
                            style={{ backgroundColor: subjectColorMap.get(quickSubject) }}
                        />
                        <BookOpen size={12} />
                        <span>Subject: {shortSubjectLabel(quickSubject)}</span>
                        <ChevronDown size={11} />
                    </button>

                    {openMenu === 'subject' && (
                        <div className="uni-quick-popover">
                            <div className="uni-quick-popover-title">Pick Subject</div>
                            {uniSubjects.map((sub) => (
                                <button
                                    key={sub}
                                    type="button"
                                    className={`uni-quick-popover-item ${quickSubject === sub ? 'active' : ''}`}
                                    onClick={() => {
                                        setQuickSubject(sub);
                                        setOpenMenu(null);
                                    }}
                                >
                                    <span
                                        className="cal-task-dot"
                                        style={{ backgroundColor: subjectColorMap.get(sub) }}
                                    />
                                    <span>{sub}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <input
                    ref={activeInputRef}
                    type="text"
                    className="uni-quick-input"
                    placeholder="Type a university task and press Enter..."
                    value={quickTitle}
                    onChange={(e) => setQuickTitle(e.target.value)}
                />

                <div className="uni-quick-chip-wrap">
                    <button
                        type="button"
                        className={`uni-quick-chip date-chip ${openMenu === 'date' ? 'is-open' : ''}`}
                        onClick={() => setOpenMenu((prev) => (prev === 'date' ? null : 'date'))}
                    >
                        <Calendar size={11} />
                        <span>Due: {quickDeadline}</span>
                        <ChevronDown size={10} />
                    </button>

                    {openMenu === 'date' && (
                        <MiniCalendarPicker
                            selectedDateStr={quickDeadline}
                            onSelectDate={(formattedDate) => {
                                setQuickDeadline(formattedDate);
                                if (!quickPriorityManual) {
                                    setQuickPriority(
                                        computeDynamicPriority({ date: formattedDate }, uniPriorities)
                                    );
                                }
                            }}
                            onClose={() => setOpenMenu(null)}
                        />
                    )}
                </div>

                <div className="uni-quick-chip-wrap">
                    <button
                        type="button"
                        className={`uni-quick-chip ${openMenu === 'priority' ? 'is-open' : ''}`}
                        onClick={() => setOpenMenu((prev) => (prev === 'priority' ? null : 'priority'))}
                    >
                        <Flag size={11} />
                        <span>Priority: {activePriorityLabel}</span>
                        <ChevronDown size={11} />
                    </button>

                    {openMenu === 'priority' && (
                        <div className="uni-quick-popover right-aligned">
                            <div className="uni-quick-popover-title">Set Priority</div>
                            <button
                                type="button"
                                className={`uni-quick-popover-item ${!quickPriorityManual ? 'active' : ''}`}
                                onClick={() => {
                                    setQuickPriorityManual(false);
                                    setQuickPriority(computeDynamicPriority({ date: quickDeadline }, uniPriorities));
                                    setOpenMenu(null);
                                }}
                            >
                                <span>Auto from Due Date</span>
                            </button>
                            {uniPriorities.map((opt) => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    className={`uni-quick-popover-item ${quickPriorityManual && quickPriority === opt.value ? 'active' : ''}`}
                                    onClick={() => {
                                        setQuickPriority(opt.value);
                                        setQuickPriorityManual(true);
                                        setOpenMenu(null);
                                    }}
                                >
                                    <span>{opt.label}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="uni-quick-chip-wrap">
                    <button
                        type="button"
                        className={`uni-quick-chip ${openMenu === 'nature' ? 'is-open' : ''}`}
                        onClick={() => setOpenMenu((prev) => (prev === 'nature' ? null : 'nature'))}
                    >
                        <Tag size={11} />
                        <span>Type: {activeNatureLabel}</span>
                        <ChevronDown size={11} />
                    </button>

                    {openMenu === 'nature' && (
                        <div className="uni-quick-popover right-aligned">
                            <div className="uni-quick-popover-title">Pick Task Type</div>
                            {uniNatures.map((opt) => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    className={`uni-quick-popover-item ${quickBadge === opt.value ? 'active' : ''}`}
                                    onClick={() => {
                                        setQuickBadge(opt.value);
                                        setOpenMenu(null);
                                    }}
                                >
                                    <span>{opt.label}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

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