import React, { useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import './CalendarView.css';

const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

export default function CalendarView({ tasks = [], onDayClick }) {
    const [currentDate, setCurrentDate] = useState(new Date(2026, 11, 1)); // Default Dec 2026
    const [animationKey, setAnimationKey] = useState(0);

    const year = currentDate.getFullYear();
    const monthIndex = currentDate.getMonth();
    const monthName = MONTH_NAMES[monthIndex];
    const today = new Date();

    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const startDayOffset = new Date(year, monthIndex, 1).getDay();
    const daysInPrevMonth = new Date(year, monthIndex, 0).getDate();

    const handlePrevMonth = () => {
        setCurrentDate(new Date(year, monthIndex - 1, 1));
        setAnimationKey(prev => prev + 1);
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(year, monthIndex + 1, 1));
        setAnimationKey(prev => prev + 1);
    };

    const goToday = () => {
        setCurrentDate(new Date());
        setAnimationKey(prev => prev + 1);
    };

    const getItemsForDay = (dayNum, targetMonthName, targetYear) => {
        const targetMonthStr = targetMonthName.slice(0, 3);
        const targetDateStr = `${targetMonthStr} ${dayNum}, ${targetYear}`;
        const paddedDateStr = `${targetMonthStr} ${String(dayNum).padStart(2, '0')}, ${targetYear}`;

        return tasks.filter(item => {
            if (!item.date) return false;
            return item.date.includes(targetDateStr) || item.date.includes(paddedDateStr);
        });
    };

    const handleCellClick = (dayNum, isCurrentMonth, cellMonthIndex, cellYear) => {
        if (!isCurrentMonth) return;
        const targetMonthName = MONTH_NAMES[cellMonthIndex];
        const targetMonthStr = targetMonthName.slice(0, 3);
        const dateStr = `${targetMonthStr} ${dayNum}, ${cellYear}`;
        if (onDayClick) {
            onDayClick(dateStr);
        }
    };

    // Build complete grid cells including previous/next month padding
    const cells = [];

    // Previous month trailing days
    for (let i = startDayOffset - 1; i >= 0; i--) {
        const prevMonthIndex = monthIndex === 0 ? 11 : monthIndex - 1;
        const prevYear = monthIndex === 0 ? year - 1 : year;
        cells.push({
            day: daysInPrevMonth - i,
            currentMonth: false,
            monthIndex: prevMonthIndex,
            year: prevYear
        });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
        cells.push({
            day: d,
            currentMonth: true,
            monthIndex: monthIndex,
            year: year
        });
    }

    // Next month leading days to complete the grid rows (multiples of 7)
    const remaining = (7 - (cells.length % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
        const nextMonthIndex = monthIndex === 11 ? 0 : monthIndex + 1;
        const nextYear = monthIndex === 11 ? year + 1 : year;
        cells.push({
            day: i,
            currentMonth: false,
            monthIndex: nextMonthIndex,
            year: nextYear
        });
    }

    return (
        <div className="academic-view-container animate-slide-up">
            <div className="card academic-table-card" style={{ height: '79vh', maxHeight: '79vh', display: 'flex', flexDirection: 'column' }}>
                <div className="academic-header" style={{ flexShrink: 0 }}>
                    <div className="academic-title-group">
                        <div className="academic-title-row">
                            <CalendarIcon size={18} />
                            <h2>{monthName} {year} — Academic Schedule</h2>
                        </div>
                        <div className="academic-meta-badges">
                            <span className="meta-chip">Multi-Month Navigation</span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button type="button" className="semester-pill" onClick={goToday}>Today</button>
                        <button type="button" className="semester-pill" onClick={handlePrevMonth}><ChevronLeft size={15} /> Prev</button>
                        <span className="meta-chip" style={{ fontWeight: 800 }}>{monthName} {year}</span>
                        <button type="button" className="semester-pill" onClick={handleNextMonth}>Next <ChevronRight size={15} /></button>
                    </div>
                </div>
                <div key={animationKey} className="calendar-month-animated" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <div
                        className="google-cal-grid"
                        style={{
                            flex: 1,
                            overflow: 'hidden',
                            gridTemplateRows: `auto repeat(${Math.ceil(cells.length / 7)}, minmax(0, 1fr))`
                        }}
                    >
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                            <div key={d} style={{ textAlign: 'center', fontWeight: 800, fontSize: '11px', padding: '8px 0', color: 'var(--text-muted)', background: 'var(--bg-subtle)', borderBottom: '1.5px solid var(--border-light)' }}>
                                {d}
                            </div>
                        ))}

                        {cells.map((cell, idx) => {
                            const cellMonthName = MONTH_NAMES[cell.monthIndex];
                            const dayItems = getItemsForDay(cell.day, cellMonthName, cell.year);
                            const isToday =
                                cell.currentMonth &&
                                cell.day === today.getDate() &&
                                cell.monthIndex === today.getMonth() &&
                                cell.year === today.getFullYear();

                            return (
                                <div
                                    key={idx}
                                    onClick={() => handleCellClick(cell.day, cell.currentMonth, cell.monthIndex, cell.year)}
                                    style={{
                                        padding: '6px 8px',
                                        background: cell.currentMonth ? 'var(--bg-card)' : 'var(--bg-subtle)',
                                        opacity: cell.currentMonth ? 1 : 0.4,
                                        borderRight: '1px solid var(--border-light)',
                                        borderBottom: '1px solid var(--border-light)',
                                        cursor: cell.currentMonth ? 'pointer' : 'default',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'space-between',
                                        overflow: 'hidden'
                                    }}
                                    className="calendar-day-cell"
                                >
                                    <span className={`google-cal-day-num ${isToday ? 'today' : ''}`}>{cell.day}</span>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                        {cell.currentMonth && dayItems.map((item, i) => (
                                            <span key={i} className={`cal-task-dot dot-${item.badge}`} style={{ width: '8px', height: '8px', borderRadius: '50%' }} />
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <div className="cal-legend-bar" style={{ flexShrink: 0, marginTop: '12px' }}>
                        <span style={{ fontWeight: 800, color: 'var(--text-heading)', marginRight: '4px' }}>Task Legend:</span>
                        <span className="cal-legend-item"><span className="cal-task-dot dot-assignment" /> Assignment</span>
                        <span className="cal-legend-item"><span className="cal-task-dot dot-quiz" /> Quiz</span>
                        <span className="cal-legend-item"><span className="cal-task-dot dot-revise" /> Revise</span>
                        <span className="cal-legend-item"><span className="cal-task-dot dot-exam" /> Exam</span>
                        <span className="cal-legend-item"><span className="cal-task-dot dot-presentation" /> Presentation</span>
                        <span className="cal-legend-item"><span className="cal-task-dot dot-project" /> Project</span>
                        <span className="cal-legend-item"><span className="cal-task-dot dot-lab" /> Lab</span>
                    </div>
                </div>
            </div>
        </div>
    );
}