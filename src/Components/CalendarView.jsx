import React, { useState, useEffect, useCallback } from 'react';
import {
    Calendar as CalendarIcon,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import './CalendarView.css';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const FALLBACK_NATURES = [
    { label: 'Assignment', value: 'assignment' },
    { label: 'Quiz', value: 'quiz' },
    { label: 'Revise', value: 'revise' },
    { label: 'Exam', value: 'exam' },
    { label: 'Presentation', value: 'presentation' },
    { label: 'Project', value: 'project' },
    { label: 'Lab', value: 'lab' },
    { label: 'Seminar', value: 'seminar' },
    { label: 'Workshop', value: 'workshop' },
    { label: 'Reading', value: 'reading' },
    { label: 'Research', value: 'research' },
    { label: 'Practical', value: 'practical' }
];

const readNaturesFromStorage = () => {
    try {
        const raw = localStorage.getItem('focusdesk_uni_natures');
        const parsed = raw ? JSON.parse(raw) : null;
        if (!Array.isArray(parsed) || parsed.length === 0) return FALLBACK_NATURES;

        const normalized = parsed
            .map((item) => {
                if (typeof item === 'string') {
                    const slug = item.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                    return slug ? { label: item, value: slug } : null;
                }
                if (item && item.value) {
                    return {
                        label: item.label || item.value,
                        value: item.value
                    };
                }
                return null;
            })
            .filter(Boolean);

        return normalized.length > 0 ? normalized : FALLBACK_NATURES;
    } catch {
        return FALLBACK_NATURES;
    }
};

export default function CalendarView({ tasks = [], onDayClick }) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [slideDirection, setSlideDirection] = useState('next');
    const [monthKey, setMonthKey] = useState(0);
    const [natures, setNatures] = useState(readNaturesFromStorage);

    const syncNatures = useCallback(() => {
        setNatures(readNaturesFromStorage());
    }, []);

    useEffect(() => {
        syncNatures();
        const handleStorage = (e) => {
            if (!e.key || e.key === 'focusdesk_uni_natures') {
                syncNatures();
            }
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, [syncNatures]);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const today = new Date();

    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const prevMonth = () => {
        setSlideDirection('prev');
        setMonthKey((k) => k + 1);
        setCurrentDate(new Date(year, month - 1, 1));
    };

    const nextMonth = () => {
        setSlideDirection('next');
        setMonthKey((k) => k + 1);
        setCurrentDate(new Date(year, month + 1, 1));
    };

    const goToday = () => {
        setSlideDirection('next');
        setMonthKey((k) => k + 1);
        setCurrentDate(new Date());
    };

    const cells = [];
    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
        cells.push({ day: daysInPrevMonth - i, currentMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
        cells.push({ day: d, currentMonth: true });
    }
    const remaining = (7 - (cells.length % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
        cells.push({ day: i, currentMonth: false });
    }

    const monthTitle = currentDate.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric'
    });

    const formatDateString = (dateObj) =>
        dateObj.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });

    const normalizeDate = (str) =>
        String(str || '').toLowerCase().replace(/,/g, '').replace(/\s+/g, ' ').trim();

    const getTasksForDate = (dateObj) => {
        const target = normalizeDate(formatDateString(dateObj));
        return tasks.filter((t) => {
            if (!t.date) return false;
            const current = normalizeDate(t.date);
            return current === target || current.startsWith(target);
        });
    };

    const handleCellClick = (cell) => {
        if (!cell.currentMonth || !onDayClick) return;
        const clickedDate = new Date(year, month, cell.day);
        onDayClick(formatDateString(clickedDate));
    };

    return (
        <div className="calendar-page-container animate-fade">
            <div className="card master-table-card">
                <div className="card-header">
                    <div className="card-title-group">
                        <CalendarIcon size={18} />
                        <h2>{monthTitle}</h2>
                    </div>

                    <div className="calendar-header-controls">
                        <button type="button" className="cal-nav-btn" onClick={goToday}>
                            Today
                        </button>
                        <button type="button" className="cal-nav-btn" onClick={prevMonth} aria-label="Previous Month">
                            <ChevronLeft size={14} />
                        </button>
                        <button type="button" className="cal-nav-btn" onClick={nextMonth} aria-label="Next Month">
                            <ChevronRight size={14} />
                        </button>
                    </div>
                </div>

                <div
                    key={monthKey}
                    className={`google-cal-grid ${slideDirection === 'next' ? 'cal-anim-next' : 'cal-anim-prev'}`}
                >
                    {weekdays.map((day) => (
                        <div key={day} className="google-cal-weekday">{day}</div>
                    ))}

                    {cells.map((cell, idx) => {
                        const cellDate = cell.currentMonth ? new Date(year, month, cell.day) : null;
                        const isToday =
                            cell.currentMonth &&
                            cell.day === today.getDate() &&
                            month === today.getMonth() &&
                            year === today.getFullYear();

                        const dayTasks = cellDate ? getTasksForDate(cellDate) : [];

                        return (
                            <div
                                key={idx}
                                onClick={() => handleCellClick(cell)}
                                className={`google-cal-cell ${!cell.currentMonth ? 'outside-month' : ''}`}
                            >
                                <span className={`google-cal-day-num ${isToday ? 'today' : ''}`}>
                                    {cell.day}
                                </span>

                                <div className="cal-dots-container">
                                    {dayTasks.map((task) => (
                                        <span
                                            key={task.id}
                                            className={`cal-task-dot dot-${task.badge}`}
                                            title={`${task.title} (${task.badge})`}
                                        />
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="cal-legend-bar">
                    {natures.map((nature) => (
                        <span key={nature.value} className="cal-legend-item">
                            <span className={`cal-task-dot dot-${nature.value}`} />
                            <span>{nature.label}</span>
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}