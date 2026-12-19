import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Bell, Moon, CheckSquare, Calendar, X, Clock } from 'lucide-react';
import Navbar from './Components/Navbar';
import Dashboard from './Components/Dashboard';
import Timetable from './Components/Timetable';
import CalendarView from './Components/CalendarView';
import CourseOutlineView from './Components/CourseOutlineView';
import DoneBasketDrawer from './Components/DoneBasketDrawer';
import DeleteConfirmModal from './Components/DeleteConfirmModal';
import LandingPage from './Components/LandingPage';
import { coursesData } from './data/academicData';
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
import PageCurtain from './animations/PageCurtain';

export const PLUS_JAKARTA_STACK = "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
export const FIRA_CODE_STACK = "'Fira Code', ui-monospace, SFMono-Regular, monospace";
const COLOR_SCHEMA_VERSION = 'v2_charcoal';

const DEFAULT_NAMAZ_TIMES = {
    Fajr: '05:35',
    Dhuhr: '12:15',
    Asr: '15:45',
    Maghrib: '17:15',
    Isha: '18:45'
};

const PRAYER_ORDER = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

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

    const [activeTab, setActiveTab] = useState('dashboard');
    const [selectedCourse, setSelectedCourse] = useState('App. of Info. & Comm. Tech.');
    const [isDoneBasketOpen, setIsDoneBasketOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [filterDays, setFilterDays] = useState(null);
    const [quickFocusTrigger, setQuickFocusTrigger] = useState(0);

    const [namazTimes, setNamazTimes] = useState(() => {
        try {
            const saved = localStorage.getItem('focusdesk_namaz_times');
            return saved ? { ...DEFAULT_NAMAZ_TIMES, ...JSON.parse(saved) } : DEFAULT_NAMAZ_TIMES;
        } catch {
            return DEFAULT_NAMAZ_TIMES;
        }
    });

    const [nowMinutes, setNowMinutes] = useState(() => {
        const d = new Date();
        return d.getHours() * 60 + d.getMinutes();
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
        setActiveTab(nextTab);
    };

    const handleToggleTheme = (explicitMode) => {
        setIsCurtainActive(true);
        const newMode = typeof explicitMode === 'boolean' ? explicitMode : !darkMode;

        setTimeout(() => {
            setDarkMode(newMode);
            document.documentElement.setAttribute('data-theme', newMode ? 'dark' : 'light');
            try {
                localStorage.setItem('focusdesk_dark_mode', String(newMode));
            } catch {
                // ignore
            }
        }, 280);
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
            setNowMinutes(d.getHours() * 60 + d.getMinutes());
        };
        const id = setInterval(tickClock, 30000);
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

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
        try {
            localStorage.setItem('focusdesk_dark_mode', String(darkMode));
            localStorage.setItem('focusdesk_light_colors', JSON.stringify(lightColors));
            localStorage.setItem('focusdesk_light_colors_ver', COLOR_SCHEMA_VERSION);
            localStorage.setItem('focusdesk_dark_colors', JSON.stringify(darkColors));
            localStorage.setItem('focusdesk_dark_colors_ver', COLOR_SCHEMA_VERSION);
        } catch { /* ignore */ }

        const palette = darkMode ? darkColors : lightColors;
        const root = document.documentElement;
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
            darkMode ? 'rgba(59, 130, 246, 0.09)' : 'rgba(37, 99, 235, 0.05)'
        );
        root.style.setProperty(
            '--soft-tint-routine',
            darkMode ? 'rgba(20, 184, 166, 0.09)' : 'rgba(13, 148, 136, 0.05)'
        );
        root.style.setProperty(
            '--soft-tint-namaz',
            darkMode ? 'rgba(16, 185, 129, 0.11)' : 'rgba(5, 150, 105, 0.07)'
        );
        root.style.setProperty(
            '--soft-tint-alert',
            darkMode ? 'rgba(245, 158, 11, 0.12)' : 'rgba(217, 119, 6, 0.07)'
        );
    }, [darkMode, lightColors, darkColors]);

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

    const currentNamazToPray = useMemo(() => {
        const entries = PRAYER_ORDER
            .map((name) => {
                const mins = parseHHMMToMinutes(namazTimes[name]);
                return mins === null ? null : { name, mins };
            })
            .filter(Boolean);

        if (entries.length === 0) {
            return { name: 'Fajr', timeLabel: '5:35 AM', status: 'Prayer time' };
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

    const notificationsList = useMemo(() => {
        const items = [];

        Object.entries(namazTimes).forEach(([prayerName, hhmm]) => {
            const targetMins = parseHHMMToMinutes(hhmm);
            if (targetMins === null) return;
            const diff = targetMins - nowMinutes;

            if (diff >= 0 && diff <= 10) {
                items.push({
                    id: `namaz-pre-${prayerName}`,
                    category: 'namaz',
                    badge: 'Namaz Alert',
                    title: diff === 0 ? `${prayerName} time has started` : `${prayerName} in ${diff} min`,
                    detail: `Scheduled at ${formatMinutesTo12h(targetMins)}`
                });
            } else if (diff < 0 && diff >= -35) {
                items.push({
                    id: `namaz-active-${prayerName}`,
                    category: 'namaz',
                    badge: 'Namaz',
                    title: `${prayerName} window active`,
                    detail: `Started ${Math.abs(diff)} min ago (${formatMinutesTo12h(targetMins)})`
                });
            }
        });

        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        tasks.forEach((t) => {
            const due = new Date(t.date);
            if (isNaN(due.getTime())) return;
            due.setHours(0, 0, 0, 0);
            const daysLeft = Math.round((due.getTime() - todayStart.getTime()) / 86400000);
            if (daysLeft < 0) {
                items.push({
                    id: `uni-overdue-${t.id}`,
                    category: 'deadline',
                    badge: 'Overdue',
                    title: t.title,
                    detail: `${t.subject} · ${Math.abs(daysLeft)}d overdue`
                });
            } else if (daysLeft === 0) {
                items.push({
                    id: `uni-today-${t.id}`,
                    category: 'deadline',
                    badge: 'Due Today',
                    title: t.title,
                    detail: `${t.subject} · Due today`
                });
            }
        });

        const openRoutine = routineTasks.filter((r) => !r.completed);
        if (openRoutine.length > 0) {
            const readingOrLife = openRoutine.filter((r) => {
                const cat = String(r.category || '').toLowerCase();
                return cat.includes('read') || cat.includes('learn') || cat.includes('diary') || cat.includes('remind');
            });
            const focusItem = readingOrLife[0] || openRoutine[0];
            items.push({
                id: `routine-reminder-${focusItem.id}`,
                category: 'routine',
                badge: focusItem.category || 'Routine',
                title: focusItem.title,
                detail: `${openRoutine.length} open daily routine ${openRoutine.length === 1 ? 'item' : 'items'}`
            });
        }

        return items;
    }, [namazTimes, nowMinutes, tasks, routineTasks]);

    const handleSelectCourse = (courseLabel) => {
        setSelectedCourse(courseLabel);
        setActiveTab('courses');
    };

    const handleFocusQuickAdd = () => {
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
    }, [deleteModal.isOpen, isDoneBasketOpen, isNotificationsOpen, darkMode]);

    const navbarCourses = Array.isArray(coursesData)
        ? coursesData.map((item) => item.sidebarLabel || item.title).filter(Boolean)
        : undefined;

    return (
        <>
            {isCurtainActive && (
                <PageCurtain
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
                    style={{ minHeight: '100vh', width: '100%', display: 'flex', flexDirection: 'column' }}
                >
                    <div
                        className="app-workspace-shell"
                        style={{ flex: 1, minWidth: 0, width: '100%', display: 'flex', flexDirection: 'column' }}
                    >
                        <div className="navbar-container">
                            <Navbar
                                activeTab={activeTab}
                                setActiveTab={handleTabChange}
                                courses={navbarCourses}
                                selectedCourse={selectedCourse}
                                onSelectCourse={handleSelectCourse}
                                onToggleDoneBasket={() => setIsDoneBasketOpen((prev) => !prev)}
                                completedCount={completedTasks.length}
                                unreadNotificationsCount={notificationsList.length}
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
                            />
                        </div>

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
                    </div>
                </div>
            )}

            {activeTab !== 'landing' && isNotificationsOpen && (
                <div className="notif-center-backdrop animate-fade" onClick={() => setIsNotificationsOpen(false)}>
                    <aside
                        className="notif-center-drawer notif-drawer-wide animate-soft-reveal"
                        aria-label="Notifications Center"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="notif-center-header">
                            <div className="notif-center-title-wrap">
                                <Bell size={15} />
                                <h3>Reminders &amp; Namaz</h3>
                            </div>
                            <button
                                type="button"
                                className="notif-close-btn"
                                onClick={() => setIsNotificationsOpen(false)}
                                aria-label="Close notifications"
                            >
                                <X size={14} />
                            </button>
                        </div>

                        <div className="notif-center-body">
                            <div className="notif-current-namaz-card">
                                <div className="notif-current-namaz-top">
                                    <Moon size={14} />
                                    <span>Current Namaz to Pray</span>
                                </div>
                                <div className="notif-current-namaz-main">
                                    <span className="notif-current-namaz-name">{currentNamazToPray.name}</span>
                                    <span className="notif-current-namaz-time">{currentNamazToPray.timeLabel}</span>
                                </div>
                                <div className="notif-current-namaz-next">
                                    Next: {currentNamazToPray.nextName} ({currentNamazToPray.nextTimeLabel})
                                </div>
                            </div>

                            <div className="notif-section-block">
                                <div className="notif-section-heading">
                                    <Moon size={13} />
                                    <span>Namaz Schedule (5–10m Alert)</span>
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
                            </div>

                            <div className="notif-section-block">
                                <div className="notif-section-heading">
                                    <Clock size={13} />
                                    <span>Active Alerts ({notificationsList.length})</span>
                                </div>

                                {notificationsList.length === 0 ? (
                                    <div className="notif-empty-state">
                                        No urgent Namaz, deadline, or routine alerts right now.
                                    </div>
                                ) : (
                                    <div className="notif-items-stack">
                                        {notificationsList.map((n) => (
                                            <div key={n.id} className={`notif-item-card is-${n.category}`}>
                                                <div className="notif-item-top">
                                                    <span className="notif-item-badge">
                                                        {n.category === 'namaz' && <Moon size={11} />}
                                                        {n.category === 'deadline' && <Calendar size={11} />}
                                                        {n.category === 'routine' && <CheckSquare size={11} />}
                                                        <span>{n.badge}</span>
                                                    </span>
                                                </div>
                                                <div className="notif-item-title">{n.title}</div>
                                                <div className="notif-item-detail">{n.detail}</div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </aside>
                </div>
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