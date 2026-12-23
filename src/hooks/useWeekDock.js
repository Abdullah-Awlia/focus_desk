import { useCallback, useEffect, useMemo, useState } from 'react';
import { getWeekDaysList, toIsoDayKey, toStartOfDay } from '../utils/dates';
import { hashSubjectAccent } from '../utils/subjects';

export function useWeekDock(tasks, todayDayStamp) {
    const [dockWeekOffset, setDockWeekOffset] = useState(0);
    const [dockDrawerDayIso, setDockDrawerDayIso] = useState(null);
    const [dockAppliedFilter, setDockAppliedFilter] = useState(null);

    useEffect(() => {
        const handleDockOutsideOrEsc = (e) => {
            if (e.type === 'keydown' && e.key === 'Escape') {
                setDockDrawerDayIso(null);
            } else if (e.type === 'pointerdown') {
                const target = e.target instanceof Element ? e.target : null;
                const isInsideDock = target?.closest(
                    '.week-dock-shell, .picker-menu-options, .more-actions-menu, .mini-cal-popover'
                );
                if (!isInsideDock) setDockDrawerDayIso(null);
            }
        };
        document.addEventListener('pointerdown', handleDockOutsideOrEsc);
        document.addEventListener('keydown', handleDockOutsideOrEsc);
        return () => {
            document.removeEventListener('pointerdown', handleDockOutsideOrEsc);
            document.removeEventListener('keydown', handleDockOutsideOrEsc);
        };
    }, []);

    const subjectColorMap = useMemo(() => {
        const map = new Map();
        tasks.forEach((t) => {
            if (t?.subject && !map.has(t.subject)) {
                map.set(t.subject, hashSubjectAccent(t.subject));
            }
        });
        return map;
    }, [tasks]);

    const dockWeekDays = useMemo(() => {
        const todayDay = toStartOfDay(todayDayStamp) || toStartOfDay(new Date());
        const days = getWeekDaysList(dockWeekOffset, todayDay);
        const countByIso = new Map();
        tasks.forEach((t) => {
            const iso = toIsoDayKey(toStartOfDay(t.date));
            if (!iso) return;
            countByIso.set(iso, (countByIso.get(iso) || 0) + 1);
        });
        return days.map((d) => ({
            ...d,
            taskCount: countByIso.get(d.isoKey) || 0
        }));
    }, [dockWeekOffset, tasks, todayDayStamp]);

    const activeDrawerDay = useMemo(() => {
        if (!dockDrawerDayIso) return null;
        const found = dockWeekDays.find((d) => d.isoKey === dockDrawerDayIso);
        if (!found) return null;
        const dayTasks = tasks.filter((t) => toIsoDayKey(toStartOfDay(t.date)) === dockDrawerDayIso);
        return { ...found, dayTasks };
    }, [dockDrawerDayIso, dockWeekDays, tasks]);

    const dockRangeLabel = useMemo(() => {
        if (dockWeekDays.length === 0) return '';
        const first = dockWeekDays[0];
        const last = dockWeekDays[dockWeekDays.length - 1];
        return `${first.monthShort} ${first.dayNum} – ${last.monthShort} ${last.dayNum}`;
    }, [dockWeekDays]);

    const handleApplyDockFilter = useCallback((weekOffset, dayIso = null) => {
        setDockAppliedFilter({ weekOffset, dayIso });
        setDockDrawerDayIso(null);
    }, []);

    return {
        dockWeekOffset,
        setDockWeekOffset,
        dockDrawerDayIso,
        setDockDrawerDayIso,
        dockAppliedFilter,
        setDockAppliedFilter,
        subjectColorMap,
        dockWeekDays,
        activeDrawerDay,
        dockRangeLabel,
        handleApplyDockFilter
    };
}
