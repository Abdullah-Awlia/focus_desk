import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Bell, Moon, CheckSquare, GraduationCap, X } from 'lucide-react';
import Navbar from './Components/Navbar';
import Dashboard from './Components/Dashboard';
import Timetable from './Components/Timetable';
import CalendarView from './Components/CalendarView';
import CourseOutlineView from './Components/CourseOutlineView';
import DoneBasketDrawer from './Components/DoneBasketDrawer';
import DeleteConfirmModal from './Components/DeleteConfirmModal';
import LandingPage from './Components/LandingPage';
import WeeklyScheduleDock from './Components/WeeklyScheduleDock';
import { coursesData } from './data/academicData';
import PageCurtain from './animations/PageCurtain';
import SettingsPage, {
    DEFAULT_PROFILE,
    DEFAULT_LIGHT_TOKENS,
    DEFAULT_DARK_TOKENS
} from './Components/SettingsPage';

import {
    useAppEntranceAnimation,
    usePageTransitionAnimation,
    useAmbientLiveAnimations,
} from './animations/useFocusAnimations';
import { triggerConfettiBurst } from './animations/GsapInteractive';

export const PLUS_JAKARTA_STACK = "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
export const FIRA_CODE_STACK = "'Fira Code', ui-monospace, SFMono-Regular, monospace";
const COLOR_SCHEMA_VERSION = 'v2_charcoal';

export const DEFAULT_NAMAZ_TIMES = {
    Fajr: '05:40',
    Dhuhr: '12:12',
    Asr: '15:41',
    Maghrib: '17:18',
    Isha: '18:43'
};

const PRAYER_ORDER = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

const NATURE_LABELS = {
    assignment: 'assignment',
    quiz: 'quiz',
    revise: 'revision',
    exam: 'exam',
    presentation: 'presentation',
    project: 'project',
    lab: 'lab',
    seminar: 'seminar',
    workshop: 'workshop',
    reading: 'reading',
    research: 'research',
    practical: 'practical'
};

const NATURE_PLURALS = {
    quiz: 'quizzes',
    revision: 'revisions',
    research: 'research tasks'
};

const SUBJECT_COLOR_PALETTE = [
    '#2563eb',
    '#0d9488',
    '#7c3aed',
    '#d97706',
    '#059669',
    '#db2777',
    '#4f46e5',
    '#ea580c',
    '#0284c7',
    '#65a30d'
];

const getSubjectAccent = (subj) => {
    let hash = 0;
    for (let i = 0; i < subj.length; i += 1) {
        hash = (hash * 31 + subj.charCodeAt(i)) >>> 0;
    }
    return SUBJECT_COLOR_PALETTE[hash % SUBJECT_COLOR_PALETTE.length];
};

const getDayStamp = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const toLocalStartOfDay = (input) => {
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

const toIsoDayKey = (dayObj) => {
    if (!dayObj) return '';
    const y = dayObj.getFullYear();
    const m = String(dayObj.getMonth() + 1).padStart(2, '0');
    const d = String(dayObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

const formatDisplayDate = (dateObj = new Date()) => {
    const parsed = dateObj instanceof Date ? dateObj : new Date(dateObj);
    if (isNaN(parsed.getTime())) {
        return new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
    return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const getWeekDaysList = (weekOffset = 0, todayDay = toLocalStartOfDay(new Date())) => {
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

const shortSubjectName = (sub) => {
    if (!sub) return 'General';
    if (sub === 'App. of Info. & Comm. Tech.') return 'ICT';
    if (sub === 'Prog Fundamentals') return 'PF';
    return sub;
};

const formatNatureText = (natureKey, count) => {
    const cleanKey = String(natureKey || 'task').toLowerCase();
    const singular = NATURE_LABELS[cleanKey] || cleanKey;
    if (count === 1) return singular;
    return (
        NATURE_PLURALS[singular] ||
        (singular.endsWith('s') ? singular : `${singular}s`)
    );
};

const parseHHMMToMinutes = (hhmm) => {
    if (!hhmm || typeof hhmm !== 'string' || !hhmm.includes(':')) return null;
    const [hStr, mStr] = hhmm.split(':');
    const h = Number(hStr);
    const m = Number(mStr);
    if (Number.isNaN(h) || Number.isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
};

const formatMinutesTo12h = (totalMins) => {
    const wrapped = ((totalMins % 1440) + 1440) % 1440;
    const h24 = Math.floor(wrapped / 60);
    const mins = wrapped % 60;
    const suffix = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${String(mins).padStart(2, '0')} ${suffix}`;
};

function loadSavedPalette(storageKey, defaultTokens) {
    try {
        const version = localStorage.getItem(`${storageKey}_ver`);
        const raw = localStorage.getItem(storageKey);
        if (version !== COLOR_SCHEMA_VERSION || !raw) {
            return { ...defaultTokens };
        }
        const parsed = JSON.parse(raw);
        return { ...defaultTokens, ...parsed };
    } catch {
        return { ...defaultTokens };
    }
}

export default function App() {
    const [darkMode, setDarkMode] = useState(() => {
        try {
            return localStorage.getItem('focusdesk_dark_mode') === 'true';
        } catch {
            return false;
        }
    });

    const [isTaxonomyDrawerOpen, setIsTaxonomyDrawerOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [selectedCourse, setSelectedCourse] = useState('App. of Info. & Comm. Tech.');
    const [isDoneBasketOpen, setIsDoneBasketOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [filterDays, setFilterDays] = useState(null);
    const [quickFocusTrigger, setQuickFocusTrigger] = useState(0);

    const [dockWeekOffset, setDockWeekOffset] = useState(0);
    const [dockDrawerDayIso, setDockDrawerDayIso] = useState(null);
    const [dockAppliedFilter, setDockAppliedFilter] = useState(null);

    const [namazTimes, setNamazTimes] = useState(() => {
        try {
            const saved = localStorage.getItem('focusdesk_namaz_times');
            return saved ? { ...DEFAULT_NAMAZ_TIMES, ...JSON.parse(saved) } : DEFAULT_NAMAZ_TIMES;
        } catch {
            return DEFAULT_NAMAZ_TIMES;
        }
    });

    const [clockState, setClockState] = useState(() => {
        const d = new Date();
        return {
            minutes: d.getHours() * 60 + d.getMinutes(),
            dayStamp: getDayStamp(d)
        };
    });

    const [profile, setProfile] = useState(() => {
        try {
            const saved = localStorage.getItem('focusdesk_profile');
            return saved ? { ...DEFAULT_PROFILE, ...JSON.parse(saved) } : DEFAULT_PROFILE;
        } catch {
            return DEFAULT_PROFILE;
        }
    });

    const [dashViewMode, setDashViewMode] = useState(() => {
        try {
            return localStorage.getItem('focusdesk_dash_view_mode') || 'subject_grouped';
        } catch {
            return 'subject_grouped';
        }
    });

    const [fontFamily, setFontFamily] = useState(() => {
        try {
            const saved = localStorage.getItem('focusdesk_font_family');
            return saved && saved.trim() ? saved : PLUS_JAKARTA_STACK;
        } catch {
            return PLUS_JAKARTA_STACK;
        }
    });

    const [lightColors, setLightColors] = useState(() =>
        loadSavedPalette('focusdesk_light_colors', DEFAULT_LIGHT_TOKENS)
    );

    const [darkColors, setDarkColors] = useState(() =>
        loadSavedPalette('focusdesk_dark_colors', DEFAULT_DARK_TOKENS)
    );

    const [tasks, setTasks] = useState([]);
    const [completedTasks, setCompletedTasks] = useState([]);
    const [routineTasks, setRoutineTasks] = useState(() => {
        try {
            const saved = localStorage.getItem('focusdesk_google_tasks');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    const [isCurtainActive, setIsCurtainActive] = useState(true);
    const [curtainMode] = useState('boot');
    const [isAppReady, setIsAppReady] = useState(false);

    const appShellRef = useRef(null);
    const mainContentRef = useRef(null);

    useAppEntranceAnimation(appShellRef, !isCurtainActive);
    useAmbientLiveAnimations(appShellRef);
    usePageTransitionAnimation(mainContentRef, `${activeTab}-${selectedCourse}`);

    const [deleteModal, setDeleteModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: null,
    });

    const triggerDeleteConfirmation = (title, message, onConfirm) => {
        setDeleteModal({ isOpen: true, title, message, onConfirm });
    };

    const [isDraggingTask, setIsDraggingTask] = useState(false);
    const isBackgroundBlurred = Boolean(deleteModal.isOpen);

    const handleTabChange = (nextTab) => {
        setDockDrawerDayIso(null);
        setActiveTab(nextTab);
    };

    const handleChangeColor = (tokenKey, hexValue) => {
        if (darkMode) {
            setDarkColors((prev) => ({ ...prev, [tokenKey]: hexValue }));
        } else {
            setLightColors((prev) => ({ ...prev, [tokenKey]: hexValue }));
        }
    };

    const handleApplyPreset = (tokens) => {
        if (!darkMode) {
            setLightColors({ ...DEFAULT_LIGHT_TOKENS, ...tokens });
        }
    };

    const handleResetColors = () => {
        if (darkMode) {
            setDarkColors({ ...DEFAULT_DARK_TOKENS });
            try {
                localStorage.setItem('focusdesk_dark_colors', JSON.stringify(DEFAULT_DARK_TOKENS));
                localStorage.setItem('focusdesk_dark_colors_ver', COLOR_SCHEMA_VERSION);
            } catch { /* ignore */ }
        } else {
            setLightColors({ ...DEFAULT_LIGHT_TOKENS });
            try {
                localStorage.setItem('focusdesk_light_colors', JSON.stringify(DEFAULT_LIGHT_TOKENS));
                localStorage.setItem('focusdesk_light_colors_ver', COLOR_SCHEMA_VERSION);
            } catch { /* ignore */ }
        }
    };

    useEffect(() => {
        const tickClock = () => {
            const d = new Date();
            const nextMins = d.getHours() * 60 + d.getMinutes();
            const nextStamp = getDayStamp(d);
            setClockState((prev) =>
                prev.minutes === nextMins && prev.dayStamp === nextStamp
                    ? prev
                    : { minutes: nextMins, dayStamp: nextStamp }
            );
        };
        const id = setInterval(tickClock, 15000);
        window.addEventListener('focus', tickClock);
        return () => {
            clearInterval(id);
            window.removeEventListener('focus', tickClock);
        };
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem('focusdesk_namaz_times', JSON.stringify(namazTimes));
        } catch { /* ignore */ }
    }, [namazTimes]);

    const applyThemeTokens = useCallback(
        (isDarkMode, lightPal = lightColors, darkPal = darkColors) => {
            const root = document.documentElement;
            root.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');

            const palette = isDarkMode ? darkPal : lightPal;
            root.style.setProperty('--bg-main', palette.bgMain);
            root.style.setProperty('--bg-card', palette.bgCard);
            root.style.setProperty('--text-heading', palette.textHeading);
            root.style.setProperty('--text-muted', palette.textMuted);
            root.style.setProperty('--accent-primary', palette.accentPrimary);
            root.style.setProperty('--accent-hover', palette.accentPrimary);
            root.style.setProperty('--bg-hover', palette.bgHover);
            root.style.setProperty('--bg-active', palette.bgActive);
            root.style.setProperty('--icon-color', palette.iconColor);

            root.style.setProperty(
                '--soft-tint-uni',
                isDarkMode ? 'rgba(59, 130, 246, 0.09)' : 'rgba(37, 99, 235, 0.05)'
            );
            root.style.setProperty(
                '--soft-tint-routine',
                isDarkMode ? 'rgba(20, 184, 166, 0.09)' : 'rgba(13, 148, 136, 0.05)'
            );
            root.style.setProperty(
                '--soft-tint-namaz',
                isDarkMode ? 'rgba(16, 185, 129, 0.11)' : 'rgba(5, 150, 105, 0.07)'
            );
            root.style.setProperty(
                '--soft-tint-alert',
                isDarkMode ? 'rgba(245, 158, 11, 0.12)' : 'rgba(217, 119, 6, 0.07)'
            );
        },
        [lightColors, darkColors]
    );

    useEffect(() => {
        applyThemeTokens(darkMode, lightColors, darkColors);
        try {
            localStorage.setItem('focusdesk_dark_mode', String(darkMode));
            localStorage.setItem('focusdesk_light_colors', JSON.stringify(lightColors));
            localStorage.setItem('focusdesk_light_colors_ver', COLOR_SCHEMA_VERSION);
            localStorage.setItem('focusdesk_dark_colors', JSON.stringify(darkColors));
            localStorage.setItem('focusdesk_dark_colors_ver', COLOR_SCHEMA_VERSION);
        } catch { /* ignore */ }
    }, [darkMode, lightColors, darkColors, applyThemeTokens]);

    const applyThemeNow = useCallback(
        (modeName) => {
            const nextDark = modeName === 'dark';
            applyThemeTokens(nextDark);
            setDarkMode(nextDark);
            try {
                localStorage.setItem('focusdesk_dark_mode', String(nextDark));
            } catch { /* ignore */ }
        },
        [applyThemeTokens]
    );

    const handleToggleTheme = useCallback(
        (explicitMode) => {
            const nextDark = typeof explicitMode === 'boolean' ? explicitMode : !darkMode;
            applyThemeTokens(nextDark);
            setDarkMode(nextDark);
            try {
                localStorage.setItem('focusdesk_dark_mode', String(nextDark));
            } catch { /* ignore */ }
        },
        [darkMode, applyThemeTokens]
    );

    useEffect(() => {
        try {
            localStorage.setItem('focusdesk_profile', JSON.stringify(profile));
        } catch { /* ignore */ }
    }, [profile]);

    useEffect(() => {
        try {
            localStorage.setItem('focusdesk_dash_view_mode', dashViewMode);
        } catch { /* ignore */ }
    }, [dashViewMode]);

    useEffect(() => {
        const resolvedFont = fontFamily && fontFamily.trim() ? fontFamily : PLUS_JAKARTA_STACK;
        document.documentElement.style.setProperty('--font-sans', resolvedFont);
        document.body.style.fontFamily = resolvedFont;
        try {
            localStorage.setItem('focusdesk_font_family', resolvedFont);
        } catch { /* ignore */ }
    }, [fontFamily]);

    useEffect(() => {
        try {
            const savedActive = localStorage.getItem('bs_cs_tasks');
            if (savedActive) setTasks(JSON.parse(savedActive));
        } catch {
            // ignore
        }

        try {
            const savedCompleted = localStorage.getItem('bs_cs_completed_tasks');
            if (savedCompleted) setCompletedTasks(JSON.parse(savedCompleted));
        } catch {
            // ignore
        }
    }, []);

    useEffect(() => {
        let active = true;
        const markReady = () => {
            if (active) setIsAppReady(true);
        };

        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(markReady).catch(markReady);
        } else if (document.readyState === 'complete') {
            markReady();
        } else {
            window.addEventListener('load', markReady, { once: true });
        }

        const fallback = setTimeout(markReady, 2200);
        return () => {
            active = false;
            clearTimeout(fallback);
            window.removeEventListener('load', markReady);
        };
    }, []);

    useEffect(() => {
        const handleDockOutsideOrEsc = (e) => {
            if (e.type === 'keydown' && e.key === 'Escape') {
                setDockDrawerDayIso(null);
            } else if (e.type === 'mousedown' && !e.target.closest('.week-dock-shell')) {
                setDockDrawerDayIso(null);
            }
        };
        document.addEventListener('mousedown', handleDockOutsideOrEsc);
        document.addEventListener('keydown', handleDockOutsideOrEsc);
        return () => {
            document.removeEventListener('mousedown', handleDockOutsideOrEsc);
            document.removeEventListener('keydown', handleDockOutsideOrEsc);
        };
    }, []);

    const nowMinutes = clockState.minutes;
    const todayDayStamp = clockState.dayStamp;

    const dockSubjectColorMap = useMemo(() => {
        const map = new Map();
        tasks.forEach((t) => {
            if (t?.subject && !map.has(t.subject)) {
                map.set(t.subject, getSubjectAccent(t.subject));
            }
        });
        return map;
    }, [tasks]);

    const dockWeekDays = useMemo(() => {
        const todayDay = toLocalStartOfDay(todayDayStamp) || toLocalStartOfDay(new Date());
        const days = getWeekDaysList(dockWeekOffset, todayDay);
        const countByIso = new Map();
        tasks.forEach((t) => {
            const iso = toIsoDayKey(toLocalStartOfDay(t.date));
            if (!iso) return;
            countByIso.set(iso, (countByIso.get(iso) || 0) + 1);
        });
        return days.map((d) => ({
            ...d,
            taskCount: countByIso.get(d.isoKey) || 0
        }));
    }, [dockWeekOffset, tasks, todayDayStamp]);

    const activeDockDrawerDay = useMemo(() => {
        if (!dockDrawerDayIso) return null;
        const found = dockWeekDays.find((d) => d.isoKey === dockDrawerDayIso);
        if (!found) return null;
        const dayTasks = tasks.filter((t) => toIsoDayKey(toLocalStartOfDay(t.date)) === dockDrawerDayIso);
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
        setActiveTab('dashboard');
    }, []);

    const currentNamazToPray = useMemo(() => {
        const entries = PRAYER_ORDER
            .map((name) => {
                const mins = parseHHMMToMinutes(namazTimes[name]);
                return mins === null ? null : { name, mins };
            })
            .filter(Boolean);

        if (entries.length === 0) {
            return { name: 'Fajr', timeLabel: '5:40 AM', nextName: 'Dhuhr', nextTimeLabel: '12:12 PM' };
        }

        const nextIdx = entries.findIndex((p) => p.mins > nowMinutes);
        const activeIdx = nextIdx === -1
            ? entries.length - 1
            : (nextIdx - 1 + entries.length) % entries.length;

        const current = entries[activeIdx];
        const upcoming = entries[nextIdx === -1 ? 0 : nextIdx];

        return {
            name: current.name,
            timeLabel: formatMinutesTo12h(current.mins),
            nextName: upcoming.name,
            nextTimeLabel: formatMinutesTo12h(upcoming.mins)
        };
    }, [namazTimes, nowMinutes]);

    const { subjectGroups, dailyCategories, namazStatusNote, totalAlertsCount } = useMemo(() => {
        const todayStart = toLocalStartOfDay(todayDayStamp) || toLocalStartOfDay(new Date());
        const bySubject = new Map();
        let uniAlertCount = 0;

        tasks.forEach((t) => {
            const dueDay = toLocalStartOfDay(t.date);
            if (!dueDay) return;
            const diffDays = Math.round((dueDay.getTime() - todayStart.getTime()) / 86400000);

            let timingBucket = null;
            let timingText = '';
            if (diffDays < 0) {
                timingBucket = 'overdue';
                timingText = 'Overdue';
            } else if (diffDays === 0) {
                timingBucket = 'today';
                timingText = 'Today';
            } else if (diffDays === 1) {
                timingBucket = 'tomorrow';
                timingText = 'Tomorrow';
            }
            if (!timingBucket) return;

            uniAlertCount += 1;
            const subj = shortSubjectName(t.subject);
            const natureKey = String(t.badge || 'task').toLowerCase();

            if (!bySubject.has(subj)) {
                bySubject.set(subj, {
                    subject: subj,
                    color: getSubjectAccent(subj),
                    totalCount: 0,
                    items: new Map()
                });
            }

            const group = bySubject.get(subj);
            group.totalCount += 1;

            const itemKey = `${natureKey}-${timingBucket}`;
            if (!group.items.has(itemKey)) {
                group.items.set(itemKey, {
                    key: itemKey,
                    natureKey,
                    timingBucket,
                    timingText,
                    count: 0
                });
            }
            group.items.get(itemKey).count += 1;
        });

        const formattedGroups = Array.from(bySubject.values()).map((group) => ({
            subject: group.subject,
            color: group.color,
            totalCount: group.totalCount,
            summaryLines: Array.from(group.items.values()).map((entry) => ({
                key: entry.key,
                text: `${entry.count} ${formatNatureText(entry.natureKey, entry.count)} · ${entry.timingText}`
            }))
        }));

        const categoryCounts = new Map();
        let pendingDailyCount = 0;

        routineTasks
            .filter((r) => !r.completed)
            .forEach((r) => {
                pendingDailyCount += 1;
                const cat = (r.category || 'Routine').trim();
                categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
            });

        const catList = Array.from(categoryCounts.entries()).map(([category, count]) => ({
            category,
            count
        }));

        let prayerNote = '';
        let hasPrayerAlert = false;

        Object.entries(namazTimes).forEach(([prayerName, hhmm]) => {
            const targetMins = parseHHMMToMinutes(hhmm);
            if (targetMins === null) return;
            const diff = targetMins - nowMinutes;
            if (diff >= 0 && diff <= 15) {
                hasPrayerAlert = true;
                prayerNote = diff === 0
                    ? `${prayerName} time has started at ${formatMinutesTo12h(targetMins)}.`
                    : `${prayerName} starts in ${diff} ${diff === 1 ? 'minute' : 'minutes'} at ${formatMinutesTo12h(targetMins)}.`;
            } else if (!prayerNote && diff < 0 && diff >= -35) {
                hasPrayerAlert = true;
                prayerNote = `${prayerName} window is currently open (${formatMinutesTo12h(targetMins)}).`;
            }
        });

        return {
            subjectGroups: formattedGroups,
            dailyCategories: catList,
            namazStatusNote: prayerNote,
            totalAlertsCount: uniAlertCount + pendingDailyCount + (hasPrayerAlert ? 1 : 0)
        };
    }, [tasks, routineTasks, namazTimes, nowMinutes, todayDayStamp]);

    const handleSelectCourse = (courseLabel) => {
        setSelectedCourse(courseLabel);
        setDockDrawerDayIso(null);
        setActiveTab('courses');
    };

    const handleFocusQuickAdd = () => {
        setDockDrawerDayIso(null);
        setActiveTab('dashboard');
        setQuickFocusTrigger((c) => c + 1);
    };

    const handleMarkTaskDone = (taskToComplete, event) => {
        if (event && event.clientX && event.clientY) {
            triggerConfettiBurst(event.clientX, event.clientY);
        } else {
            triggerConfettiBurst();
        }

        const updatedActive = tasks.filter((t) => t.id !== taskToComplete.id);
        const completedItem = {
            ...taskToComplete,
            completedAt: new Date().toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
            }),
        };
        const updatedCompleted = [completedItem, ...completedTasks];

        setTasks(updatedActive);
        setCompletedTasks(updatedCompleted);

        try {
            localStorage.setItem('bs_cs_tasks', JSON.stringify(updatedActive));
            localStorage.setItem('bs_cs_completed_tasks', JSON.stringify(updatedCompleted));
        } catch {
            // ignore
        }
    };

    const handleDropTaskIntoBasket = (taskId) => {
        const taskFound = tasks.find((t) => t.id === taskId);
        if (taskFound) {
            handleMarkTaskDone(taskFound);
        }
        setIsDraggingTask(false);
    };

    const handleDeleteUniversityTask = (id) => {
        const taskToDelete = tasks.find((t) => t.id === id);
        triggerDeleteConfirmation(
            'Delete Task',
            `Delete "${taskToDelete ? taskToDelete.title : 'this task'}"?`,
            () => {
                const updatedTasks = tasks.filter((t) => t.id !== id);
                setTasks(updatedTasks);
                try {
                    localStorage.setItem('bs_cs_tasks', JSON.stringify(updatedTasks));
                } catch {
                    // ignore
                }
            }
        );
    };

    const handleDeleteAllUniTasks = () => {
        if (tasks.length === 0) return;
        triggerDeleteConfirmation(
            'Delete All University Tasks',
            `Delete all ${tasks.length} university tasks?`,
            () => {
                setTasks([]);
                try { localStorage.setItem('bs_cs_tasks', '[]'); } catch { /* ignore */ }
            }
        );
    };

    const handleDeleteAllDailyTasks = () => {
        if (routineTasks.length === 0) return;
        triggerDeleteConfirmation(
            'Delete All Daily Life Tasks',
            `Delete all ${routineTasks.length} daily life tasks?`,
            () => {
                setRoutineTasks([]);
                try { localStorage.setItem('focusdesk_google_tasks', '[]'); } catch { /* ignore */ }
            }
        );
    };

    useEffect(() => {
        const handleGlobalShortcuts = (e) => {
            const tag = e.target?.tagName?.toLowerCase();
            const isTyping =
                tag === 'input' ||
                tag === 'textarea' ||
                tag === 'select' ||
                e.target?.isContentEditable;

            if (e.key === 'Escape') {
                if (deleteModal.isOpen) {
                    setDeleteModal((prev) => ({ ...prev, isOpen: false }));
                } else if (isDoneBasketOpen) {
                    setIsDoneBasketOpen(false);
                } else if (isNotificationsOpen) {
                    setIsNotificationsOpen(false);
                }
                return;
            }

            if (isTyping || !e.altKey || e.ctrlKey || e.metaKey) return;

            const key = e.key.toLowerCase();

            switch (key) {
                case '1':
                    e.preventDefault();
                    handleTabChange('dashboard');
                    break;
                case '2':
                    e.preventDefault();
                    handleTabChange('timetable');
                    break;
                case '3':
                    e.preventDefault();
                    handleTabChange('calendar');
                    break;
                case '4':
                    e.preventDefault();
                    handleTabChange('courses');
                    break;
                case '0':
                    e.preventDefault();
                    handleTabChange('landing');
                    break;
                case 'c':
                case 'r':
                    e.preventDefault();
                    handleFocusQuickAdd();
                    break;
                case 'b':
                    e.preventDefault();
                    setIsDoneBasketOpen((prev) => !prev);
                    break;
                case 't':
                    e.preventDefault();
                    handleToggleTheme();
                    break;
                default:
                    break;
            }
        };

        window.addEventListener('keydown', handleGlobalShortcuts);
        return () => window.removeEventListener('keydown', handleGlobalShortcuts);
    }, [deleteModal.isOpen, isDoneBasketOpen, isNotificationsOpen, handleToggleTheme]);

    useEffect(() => {
        if (!isNotificationsOpen) return;
        const handleOutside = (e) => {
            if (
                !e.target.closest('.alerts-namaz-panel') &&
                !e.target.closest('.notif-tab-btn')
            ) {
                setIsNotificationsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, [isNotificationsOpen]);

    const navbarCourses = Array.isArray(coursesData)
        ? coursesData.map((item) => item.sidebarLabel || item.title).filter(Boolean)
        : undefined;

    return (
        <>
            {isCurtainActive && (
                <PageCurtain
                    mode={curtainMode}
                    isReady={isAppReady}
                    onComplete={() => {
                        setIsCurtainActive(false);
                    }}
                />
            )}

            {activeTab === 'landing' ? (
                <LandingPage
                    onLaunchApp={() => handleTabChange('dashboard')}
                    darkMode={darkMode}
                    setDarkMode={() => handleToggleTheme()}
                />
            ) : (
                <div
                    ref={appShellRef}
                    className={`app-shell-container ${isBackgroundBlurred ? 'is-background-blurred' : ''}`}
                    style={{ position: 'relative', minHeight: '100vh', width: '100%', display: 'flex', flexDirection: 'column' }}
                >
                    <div
                        className="app-workspace-shell"
                        style={{ position: 'relative', zIndex: 1, flex: 1, minWidth: 0, width: '100%', display: 'flex', flexDirection: 'column' }}
                    >
                        <Navbar
                            activeTab={activeTab}
                            setActiveTab={handleTabChange}
                            courses={navbarCourses}
                            selectedCourse={selectedCourse}
                            onSelectCourse={handleSelectCourse}
                            onToggleDoneBasket={() => setIsDoneBasketOpen((prev) => !prev)}
                            completedCount={completedTasks.length}
                            namazTimes={namazTimes}
                            totalAlertsCount={totalAlertsCount}
                            isNotificationsOpen={isNotificationsOpen}
                            onToggleNotifications={() => setIsNotificationsOpen((prev) => !prev)}
                            darkMode={darkMode}
                            onToggleTheme={handleToggleTheme}
                            dashViewMode={dashViewMode}
                            setDashViewMode={setDashViewMode}
                            fontFamily={fontFamily}
                            setFontFamily={setFontFamily}
                            onOpenLanding={() => handleTabChange('landing')}
                            uniTaskCount={tasks.length}
                            dailyTaskCount={routineTasks.length}
                            onDeleteAllUniTasks={handleDeleteAllUniTasks}
                            onDeleteAllDailyTasks={handleDeleteAllDailyTasks}
                            isTaxonomyDrawerOpen={isTaxonomyDrawerOpen}
                            onToggleTaxonomyDrawer={() => setIsTaxonomyDrawerOpen((prev) => !prev)}
                        />

                        <main ref={mainContentRef} className="page-content-shell">
                            {activeTab === 'dashboard' && (
                                <Dashboard
                                    tasks={tasks}
                                    setTasks={setTasks}
                                    routineTasks={routineTasks}
                                    setRoutineTasks={setRoutineTasks}
                                    onMarkDone={handleMarkTaskDone}
                                    onOpenUnifiedModal={handleFocusQuickAdd}
                                    onEditTask={handleFocusQuickAdd}
                                    routineFocusSignal={quickFocusTrigger}
                                    triggerDeleteConfirmation={triggerDeleteConfirmation}
                                    onDragStart={() => setIsDraggingTask(true)}
                                    onDragEnd={() => setIsDraggingTask(false)}
                                    filterDays={filterDays}
                                    setFilterDays={setFilterDays}
                                    isSidebarCollapsed={true}
                                    isDoneBasketOpen={isDoneBasketOpen}
                                    setIsDoneBasketOpen={setIsDoneBasketOpen}
                                    completedTasks={completedTasks}
                                    dashViewMode={dashViewMode}
                                    setDashViewMode={setDashViewMode}
                                    fontFamily={fontFamily}
                                    setFontFamily={setFontFamily}
                                    isTaxonomyDrawerOpen={isTaxonomyDrawerOpen}
                                    setIsTaxonomyDrawerOpen={setIsTaxonomyDrawerOpen}
                                    dockWeekOffset={dockWeekOffset}
                                    dockAppliedFilter={dockAppliedFilter}
                                    setDockAppliedFilter={setDockAppliedFilter}
                                />
                            )}
                            {activeTab === 'timetable' && <Timetable />}
                            {activeTab === 'courses' && <CourseOutlineView selectedCourseLabel={selectedCourse} />}
                            {activeTab === 'calendar' && (
                                <CalendarView
                                    tasks={tasks}
                                    setTasks={setTasks}
                                    onMarkDone={handleMarkTaskDone}
                                    onDeleteTask={handleDeleteUniversityTask}
                                />
                            )}
                            {activeTab === 'settings' && (
                                <SettingsPage
                                    profile={profile}
                                    setProfile={setProfile}
                                    darkMode={darkMode}
                                    fontFamily={fontFamily}
                                    setFontFamily={setFontFamily}
                                    activeColors={darkMode ? darkColors : lightColors}
                                    onChangeColor={handleChangeColor}
                                    onApplyPreset={handleApplyPreset}
                                    onResetColors={handleResetColors}
                                />
                            )}
                        </main>
                        {activeTab !== 'landing' && activeTab !== 'settings' && (
                            <WeeklyScheduleDock
                                dockWeekOffset={dockWeekOffset}
                                setDockWeekOffset={setDockWeekOffset}
                                dockWeekDays={dockWeekDays}
                                dockRangeLabel={dockRangeLabel}
                                dockDrawerDayIso={dockDrawerDayIso}
                                activeDrawerDay={activeDockDrawerDay}
                                setDockDrawerDayIso={setDockDrawerDayIso}
                                dockAppliedFilter={dockAppliedFilter}
                                onApplyDockFilter={handleApplyDockFilter}
                                onMarkDone={handleMarkTaskDone}
                                subjectColorMap={dockSubjectColorMap}
                                shortSubjectLabel={shortSubjectName}
                            />
                        )}
                    </div>
                </div>
            )}

            {activeTab !== 'landing' && isNotificationsOpen && (
                <aside
                    className="alerts-namaz-panel alerts-horizontal-panel alerts-tall-panel animate-soft-reveal"
                    aria-label="Reminders and Namaz"
                    role="dialog"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="notif-center-header">
                        <div className="notif-center-title-wrap">
                            <Bell size={15} />
                            <div>
                                <h3 className="notif-center-title">Daily Reminders &amp; Namaz</h3>
                            </div>
                        </div>

                        <div className="notif-center-actions">
                            <button
                                type="button"
                                className="notif-close-btn"
                                onClick={() => setIsNotificationsOpen(false)}
                                aria-label="Close notifications"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    </div>

                    <div className="alerts-horizontal-grid">
                        <section className="alerts-col-card" aria-label="Namaz Section">
                            <div className="notif-section-heading">
                                <Moon size={13} />
                                <span>Namaz</span>
                            </div>

                            <div className="notif-current-namaz-card">
                                <div className="notif-current-namaz-top">
                                    <Moon size={13} />
                                    <span>Current Namaz to Pray</span>
                                </div>
                                <div className="notif-current-namaz-main">
                                    <span className="notif-current-namaz-name">{currentNamazToPray.name}</span>
                                    <span className="notif-current-namaz-time">{currentNamazToPray.timeLabel}</span>
                                </div>
                                <div className="notif-current-namaz-next">
                                    Next: {currentNamazToPray.nextName} ({currentNamazToPray.nextTimeLabel})
                                </div>
                                {namazStatusNote && (
                                    <p className="alerts-plain-sentence">{namazStatusNote}</p>
                                )}
                            </div>

                            <div className="namaz-times-grid">
                                {Object.entries(namazTimes).map(([prayerName, timeVal]) => (
                                    <label key={prayerName} className="namaz-time-field">
                                        <span>{prayerName}</span>
                                        <input
                                            type="time"
                                            value={timeVal}
                                            onChange={(e) =>
                                                setNamazTimes((prev) => ({
                                                    ...prev,
                                                    [prayerName]: e.target.value
                                                }))
                                            }
                                        />
                                    </label>
                                ))}
                            </div>
                        </section>

                        <section className="alerts-col-card" aria-label="University Tasks Section">
                            <div className="notif-section-heading">
                                <GraduationCap size={13} />
                                <span>University Tasks</span>
                            </div>

                            {subjectGroups.length === 0 ? (
                                <p className="alerts-plain-muted">
                                    No university tasks overdue, due today, or due tomorrow.
                                </p>
                            ) : (
                                <div className="panel-uni-subject-list">
                                    {subjectGroups.map((group) => (
                                        <div
                                            key={group.subject}
                                            className="panel-uni-subject-card"
                                            style={{ borderLeftColor: group.color }}
                                        >
                                            <div className="panel-uni-subject-header">
                                                <span className="panel-uni-subject-label">
                                                    <span
                                                        className="panel-uni-subject-dot"
                                                        style={{ backgroundColor: group.color }}
                                                    />
                                                    {group.subject}
                                                </span>
                                                <span className="panel-uni-subject-total">
                                                    {group.totalCount} {group.totalCount === 1 ? 'task' : 'tasks'}
                                                </span>
                                            </div>

                                            <div className="panel-uni-text-list">
                                                {group.summaryLines.map((line) => (
                                                    <p key={line.key} className="panel-uni-text-line">
                                                        {line.text}
                                                    </p>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="alerts-col-card" aria-label="Daily Tasks Section">
                            <div className="notif-section-heading">
                                <CheckSquare size={13} />
                                <span>Daily Tasks</span>
                            </div>

                            {dailyCategories.length === 0 ? (
                                <p className="alerts-plain-muted">
                                    No pending daily routine tasks for today.
                                </p>
                            ) : (
                                <div className="daily-cat-list">
                                    {dailyCategories.map((item) => (
                                        <div key={item.category} className="daily-cat-row">
                                            <span className="daily-cat-name">{item.category}</span>
                                            <span className="daily-cat-count">
                                                {item.count} {item.count === 1 ? 'task' : 'tasks'}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                </aside>
            )}

            {activeTab !== 'landing' && (
                <DoneBasketDrawer
                    isOpen={isDoneBasketOpen}
                    setIsOpen={setIsDoneBasketOpen}
                    completedTasks={completedTasks}
                    setCompletedTasks={setCompletedTasks}
                    tasks={tasks}
                    setTasks={setTasks}
                    onDropTask={handleDropTaskIntoBasket}
                    isDraggingTask={isDraggingTask}
                />
            )}

            <DeleteConfirmModal
                isOpen={deleteModal.isOpen}
                title={deleteModal.title}
                message={deleteModal.message}
                onConfirm={deleteModal.onConfirm}
                onClose={() => setDeleteModal((prev) => ({ ...prev, isOpen: false }))}
            />
        </>
    );
}