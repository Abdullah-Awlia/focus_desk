import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDisplayDate, toStartOfDay } from '../../utils/dates';
import useFloatingPosition from '../../hooks/useFloatingPosition';
import MenuScrollHint, { useMenuScrollState } from '../../components/shared/MenuScrollHint';

const WEEKDAYS_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export default function MiniCalendarPicker({ selectedDateStr, onSelectDate, onClose, anchorRef }) {
    const calendarRef = useRef(null);
    const position = useFloatingPosition(true, anchorRef, calendarRef, 'left');
    const initialDay = toStartOfDay(selectedDateStr) || toStartOfDay(new Date());
    const [viewMonthDate, setViewMonthDate] = useState(
        () => new Date(initialDay.getFullYear(), initialDay.getMonth(), 1)
    );

    useEffect(() => {
        const day = toStartOfDay(selectedDateStr);
        if (day) {
            setViewMonthDate((prev) =>
                prev.getFullYear() === day.getFullYear() && prev.getMonth() === day.getMonth()
                    ? prev
                    : new Date(day.getFullYear(), day.getMonth(), 1)
            );
        }
    }, [selectedDateStr]);

    const year = viewMonthDate.getFullYear();
    const month = viewMonthDate.getMonth();
    const calendarScroll = useMenuScrollState(calendarRef, true, `${year}-${month}`);
    const firstWeekday = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const todayDay = toStartOfDay(new Date());
    const selectedDay = toStartOfDay(selectedDateStr);

    const cells = useMemo(() => {
        const list = [];
        for (let i = 0; i < firstWeekday; i++) {
            list.push({ dayNum: null, key: `empty-${i}` });
        }
        for (let d = 1; d <= totalDays; d++) {
            list.push({ dayNum: d, key: `day-${year}-${month}-${d}` });
        }
        return list;
    }, [firstWeekday, totalDays, year, month]);

    const pickOffsetDays = (offset) => {
        const target = new Date(todayDay.getFullYear(), todayDay.getMonth(), todayDay.getDate() + offset);
        onSelectDate(formatDisplayDate(target));
        onClose();
    };

    const monthLabel = viewMonthDate.toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric'
    });

    return createPortal(
        <div
            ref={calendarRef}
            className={`mini-cal-popover menu-scroll-container ${calendarScroll.isScrollable ? 'has-scroll-hint' : ''}`}
            style={{
                left: position?.left ?? 0,
                top: position?.top ?? 0,
                visibility: position ? 'visible' : 'hidden'
            }}
            role="dialog"
            aria-label="Select due date"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => event.stopPropagation()}
        >
            {calendarScroll.isScrollable && (
                <MenuScrollHint canScrollDown={calendarScroll.canScrollDown} />
            )}
            <div className="mini-cal-header">
                <button
                    type="button"
                    className="mini-cal-nav-btn"
                    onClick={() => setViewMonthDate(new Date(year, month - 1, 1))}
                    aria-label="Previous month"
                >
                    <ChevronLeft size={13} />
                </button>
                <span className="mini-cal-month-title">{monthLabel}</span>
                <button
                    type="button"
                    className="mini-cal-nav-btn"
                    onClick={() => setViewMonthDate(new Date(year, month + 1, 1))}
                    aria-label="Next month"
                >
                    <ChevronRight size={13} />
                </button>
            </div>

            <div className="mini-cal-weekdays">
                {WEEKDAYS_SHORT.map((wd) => (
                    <span key={wd} className="mini-cal-weekday">{wd}</span>
                ))}
            </div>

            <div className="mini-cal-grid">
                {cells.map((cell) => {
                    if (!cell.dayNum) {
                        return <span key={cell.key} className="mini-cal-empty" />;
                    }
                    const isToday =
                        todayDay &&
                        year === todayDay.getFullYear() &&
                        month === todayDay.getMonth() &&
                        cell.dayNum === todayDay.getDate();
                    const isSelected =
                        selectedDay &&
                        year === selectedDay.getFullYear() &&
                        month === selectedDay.getMonth() &&
                        cell.dayNum === selectedDay.getDate();

                    return (
                        <button
                            key={cell.key}
                            type="button"
                            className={`mini-cal-day-btn ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}`}
                            onClick={() => {
                                onSelectDate(formatDisplayDate(new Date(year, month, cell.dayNum)));
                                onClose();
                            }}
                        >
                            {cell.dayNum}
                        </button>
                    );
                })}
            </div>

            <div className="mini-cal-shortcuts">
                <button type="button" className="mini-cal-shortcut-btn" onClick={() => pickOffsetDays(0)}>
                    Today
                </button>
                <button type="button" className="mini-cal-shortcut-btn" onClick={() => pickOffsetDays(1)}>
                    Tomorrow
                </button>
                <button type="button" className="mini-cal-shortcut-btn" onClick={() => pickOffsetDays(7)}>
                    +7d
                </button>
            </div>
        </div>,
        document.body
    );
}
