export const MS_PER_DAY = 86400000;

export const toStartOfDay = (input) => {
    if (!input) return null;
    if (input instanceof Date) {
        if (isNaN(input.getTime())) return null;
        return new Date(input.getFullYear(), input.getMonth(), input.getDate());
    }
    if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
        const [y, m, day] = input.trim().split('-').map(Number);
        return new Date(y, m - 1, day);
    }
    const parsed = new Date(input);
    if (isNaN(parsed.getTime())) return null;
    return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
};

export const toIsoDayKey = (dayObj) => {
    if (!dayObj) return '';
    const y = dayObj.getFullYear();
    const m = String(dayObj.getMonth() + 1).padStart(2, '0');
    const d = String(dayObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

export const getDayStamp = (d = new Date()) => toIsoDayKey(toStartOfDay(d));

export const formatDisplayDate = (dateObj = new Date()) => {
    const parsed = dateObj instanceof Date ? dateObj : new Date(dateObj);
    if (isNaN(parsed.getTime())) {
        return new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
    return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const getWeekDaysList = (weekOffset = 0, todayDay = toStartOfDay(new Date())) => {
    const dayIdx = todayDay.getDay();
    const mondayOffset = (dayIdx === 0 ? -6 : 1 - dayIdx) + weekOffset * 7;
    const monday = new Date(todayDay.getFullYear(), todayDay.getMonth(), todayDay.getDate() + mondayOffset);

    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
        return {
            isoKey: toIsoDayKey(d),
            dayNum: d.getDate(),
            weekdayShort: d.toLocaleDateString('en-US', { weekday: 'short' }),
            monthShort: d.toLocaleDateString('en-US', { month: 'short' }),
            formattedDate: formatDisplayDate(d),
            isToday: toIsoDayKey(d) === toIsoDayKey(todayDay),
            dateObj: d
        };
    });
};

export const daysBetween = (fromDay, toDay) => {
    if (!fromDay || !toDay) return null;
    return Math.round((toDay.getTime() - fromDay.getTime()) / MS_PER_DAY);
};
