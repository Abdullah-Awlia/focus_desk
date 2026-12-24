import React, { useState, useEffect, useRef, useMemo, useCallback, Suspense, lazy } from 'react';
import Navbar from './components/layout/Navbar';
import DoneBasketDrawer from './components/shared/DoneBasketDrawer';
import DeleteConfirmModal from './components/shared/DeleteConfirmModal';
import ScrollCue from './components/shared/ScrollCue';
import WeeklyScheduleDock from './features/dashboard/components/WeeklyScheduleDock';
import { coursesData } from './data/academicData';
import RemindersPanel from './features/reminders/RemindersPanel';
import { buildReminders } from './features/reminders/reminders';
import { useDeskPreferences } from './hooks/useDeskPreferences';
import { useTheme } from './hooks/useTheme';
import { useClock } from './hooks/useClock';
import { useWeekDock } from './hooks/useWeekDock';
import { resolveCurrentPrayer } from './utils/prayer';
import { readArray, writeJson, STORAGE_KEYS } from './utils/focusStorage';
import { shortDockSubject } from './utils/subjects';
import { usePageTransitionAnimation } from './animations/usePageTransitionAnimation';
import { triggerConfettiBurst } from './animations/GsapInteractive';
import {
    applyUniversityTaskDraft,
    DEFAULT_PRIORITY_OPTIONS,
    resetRoutineTasksForDay
} from './features/dashboard/taskModel';
import { getDayStamp } from './utils/dates';

const LandingPage = lazy(() => import('./features/landing/LandingPage'));
const SettingsPage = lazy(() => import('./features/settings/SettingsPage'));
const Dashboard = lazy(() => import('./features/dashboard/Dashboard'));
const Timetable = lazy(() => import('./features/timetable/Timetable'));
const CalendarView = lazy(() => import('./features/calendar/CalendarView'));
const CourseOutlineView = lazy(() => import('./features/courses/CourseOutlineView'));
const UserGuide = lazy(() => import('./features/guide/UserGuide'));
const NotesPage = lazy(() => import('./features/notes/NotesPage'));

export default function App() {
    const {
        darkMode,
        lightColors,
        darkColors,
        handleToggleTheme,
        handleChangeColor,
        handleApplyPreset,
        handleResetColors
    } = useTheme();
    const {
        namazTimes,
        setNamazTimes,
        profile,
        setProfile,
        dashViewMode,
        setDashViewMode,
        fontFamily,
        setFontFamily
    } = useDeskPreferences();

    const [activeTab, setActiveTab] = useState('dashboard');
    const [selectedCourse, setSelectedCourse] = useState(coursesData[0]?.sidebarLabel || '');
    const [isDoneBasketOpen, setIsDoneBasketOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [universityFocusTrigger, setUniversityFocusTrigger] = useState(0);
    const [routineFocusTrigger, setRoutineFocusTrigger] = useState(0);

    const [tasks, setTasks] = useState(() => readArray(STORAGE_KEYS.TASKS));
    const [completedTasks, setCompletedTasks] = useState(() => readArray(STORAGE_KEYS.COMPLETED_TASKS));
    const [routineTasks, setRoutineTasks] = useState(() =>
        resetRoutineTasksForDay(readArray(STORAGE_KEYS.ROUTINE_TASKS), getDayStamp())
    );

    const clockState = useClock();
    const {
        dockWeekOffset,
        setDockWeekOffset,
        dockDrawerDayIso,
        setDockDrawerDayIso,
        dockAppliedFilter,
        setDockAppliedFilter,
        subjectColorMap: dockSubjectColorMap,
        dockWeekDays,
        activeDrawerDay: activeDockDrawerDay,
        dockRangeLabel,
        handleApplyDockFilter: applyDockFilter
    } = useWeekDock(tasks, clockState.dayStamp);

    const mainContentRef = useRef(null);

    usePageTransitionAnimation(mainContentRef, `${activeTab}-${selectedCourse}`);

    useEffect(() => {
        if (import.meta.env.DEV || !('serviceWorker' in navigator)) return;

        const workerUrl = new URL(`${import.meta.env.BASE_URL}sw.js`, window.location.href);
        let isRefreshing = false;
        const handleControllerChange = () => {
            if (isRefreshing) return;
            isRefreshing = true;
            window.location.reload();
        };
        navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);
        navigator.serviceWorker.register(workerUrl).catch((error) => {
            console.error('FocusDesk could not enable offline support.', error);
        });
        return () => {
            navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
        };
    }, []);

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

    const handleTabChange = useCallback((nextTab) => {
        setDockDrawerDayIso(null);
        setActiveTab(nextTab);
    }, [setDockDrawerDayIso]);

    useEffect(() => {
        const focusPageInputBeforeTyping = (event) => {
            if (
                !['dashboard', 'calendar'].includes(activeTab) ||
                event.defaultPrevented ||
                event.repeat ||
                event.isComposing ||
                event.key.length !== 1 ||
                event.key === '/' ||
                event.ctrlKey ||
                event.metaKey ||
                event.altKey
            ) {
                return;
            }

            const target = event.target instanceof Element ? event.target : null;
            if (
                !target ||
                target.closest('input, textarea, select, button, a, [contenteditable="true"], [role="button"], [role="menuitem"], [tabindex]')
            ) {
                return;
            }

            const input = document.querySelector(`[data-page-main-input="${activeTab}"]`);
            if (!input || input.disabled || input.readOnly) return;
            const bounds = input.getBoundingClientRect();
            if (bounds.width === 0 || bounds.height === 0) return;

            input.focus({ preventScroll: true });
        };

        document.addEventListener('keydown', focusPageInputBeforeTyping);
        return () => document.removeEventListener('keydown', focusPageInputBeforeTyping);
    }, [activeTab]);

    useEffect(() => writeJson(STORAGE_KEYS.TASKS, tasks), [tasks]);
    useEffect(() => writeJson(STORAGE_KEYS.COMPLETED_TASKS, completedTasks), [completedTasks]);
    useEffect(() => writeJson(STORAGE_KEYS.ROUTINE_TASKS, routineTasks), [routineTasks]);

    const nowMinutes = clockState.minutes;
    const todayDayStamp = clockState.dayStamp;

    useEffect(() => {
        setRoutineTasks((currentTasks) => resetRoutineTasksForDay(currentTasks, todayDayStamp));
    }, [todayDayStamp]);

    const handleApplyDockFilter = useCallback((weekOffset, dayIso = null) => {
        applyDockFilter(weekOffset, dayIso);
        setActiveTab('dashboard');
    }, [applyDockFilter]);

    const currentNamazToPray = useMemo(
        () => resolveCurrentPrayer(namazTimes, nowMinutes),
        [namazTimes, nowMinutes]
    );
    const { subjectGroups, dailyCategories, namazStatusNote, totalAlertsCount } = useMemo(
        () => buildReminders({ tasks, routineTasks, namazTimes, nowMinutes, todayDayStamp }),
        [tasks, routineTasks, namazTimes, nowMinutes, todayDayStamp]
    );

    const handleSelectCourse = (courseLabel) => {
        setSelectedCourse(courseLabel);
        setDockDrawerDayIso(null);
        setActiveTab('courses');
    };

    const handleFocusUniversityTask = useCallback(() => {
        setDockDrawerDayIso(null);
        setActiveTab('dashboard');
        setUniversityFocusTrigger((count) => count + 1);
    }, [setDockDrawerDayIso]);

    const handleFocusRoutineTask = useCallback(() => {
        setDockDrawerDayIso(null);
        setActiveTab('dashboard');
        setRoutineFocusTrigger((count) => count + 1);
    }, [setDockDrawerDayIso]);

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
    };

    const handleUpdateUniversityTask = useCallback((taskId, draft) => {
        const savedPriorities = readArray(STORAGE_KEYS.PRIORITIES, DEFAULT_PRIORITY_OPTIONS);
        const priorities = savedPriorities.length ? savedPriorities : DEFAULT_PRIORITY_OPTIONS;
        setTasks((previous) => previous.map((task) =>
            task.id === taskId
                ? applyUniversityTaskDraft(task, draft, priorities)
                : task
        ));
    }, []);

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
            }
        );
    };

    const handleDeleteAllUniTasks = () => {
        if (tasks.length === 0) return;
        triggerDeleteConfirmation(
            'Delete All University Tasks',
            `Delete all ${tasks.length} university tasks?`,
            () => setTasks([])
        );
    };

    const handleDeleteAllDailyTasks = () => {
        if (routineTasks.length === 0) return;
        triggerDeleteConfirmation(
            'Delete All Daily Life Tasks',
            `Delete all ${routineTasks.length} daily life tasks?`,
            () => setRoutineTasks([])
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
                    e.preventDefault();
                    handleFocusUniversityTask();
                    break;
                case 'r':
                    e.preventDefault();
                    handleFocusRoutineTask();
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
    }, [
        deleteModal.isOpen,
        isDoneBasketOpen,
        isNotificationsOpen,
        handleToggleTheme,
        handleFocusRoutineTask,
        handleFocusUniversityTask,
        handleTabChange
    ]);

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
        <Suspense fallback={<div className="app-loading" role="status">Loading FocusDesk…</div>}>
        <>
            {activeTab === 'landing' ? (
                <LandingPage
                    onLaunchApp={() => handleTabChange('dashboard')}
                    darkMode={darkMode}
                    setDarkMode={() => handleToggleTheme()}
                />
            ) : (
                <div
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
                            fontFamily={fontFamily}
                            setFontFamily={setFontFamily}
                            onOpenLanding={() => handleTabChange('landing')}
                            uniTaskCount={tasks.length}
                            dailyTaskCount={routineTasks.length}
                            onDeleteAllUniTasks={handleDeleteAllUniTasks}
                            onDeleteAllDailyTasks={handleDeleteAllDailyTasks}
                        />

                        <main ref={mainContentRef} className="page-content-shell">
                            {activeTab === 'dashboard' && (
                                <Dashboard
                                    tasks={tasks}
                                    setTasks={setTasks}
                                    routineTasks={routineTasks}
                                    setRoutineTasks={setRoutineTasks}
                                    onMarkDone={handleMarkTaskDone}
                                    onUpdateUniversityTask={handleUpdateUniversityTask}
                                    universityFocusSignal={universityFocusTrigger}
                                    routineFocusSignal={routineFocusTrigger}
                                    triggerDeleteConfirmation={triggerDeleteConfirmation}
                                    onDragStart={() => setIsDraggingTask(true)}
                                    onDragEnd={() => setIsDraggingTask(false)}
                                    isDoneBasketOpen={isDoneBasketOpen}
                                    setIsDoneBasketOpen={setIsDoneBasketOpen}
                                    completedTasks={completedTasks}
                                    dashViewMode={dashViewMode}
                                    setDashViewMode={setDashViewMode}
                                    dockWeekOffset={dockWeekOffset}
                                    dockAppliedFilter={dockAppliedFilter}
                                    setDockAppliedFilter={setDockAppliedFilter}
                                    hasExistingData={Boolean(tasks.length || routineTasks.length || completedTasks.length)}
                                    onOpenSettings={() => handleTabChange('settings')}
                                    onOpenReminders={() => setIsNotificationsOpen(true)}
                                    onOpenNotes={() => handleTabChange('notes')}
                                />
                            )}
                            {activeTab === 'timetable' && <Timetable />}
                            {activeTab === 'courses' && <CourseOutlineView selectedCourseLabel={selectedCourse} />}
                            {activeTab === 'notes' && (
                                <NotesPage triggerDeleteConfirmation={triggerDeleteConfirmation} />
                            )}
                            {activeTab === 'calendar' && (
                                <CalendarView
                                    tasks={tasks}
                                    setTasks={setTasks}
                                    onMarkDone={handleMarkTaskDone}
                                    onDeleteTask={handleDeleteUniversityTask}
                                    onUpdateUniversityTask={handleUpdateUniversityTask}
                                />
                            )}
                            {activeTab === 'settings' && (
                                <SettingsPage
                                    profile={profile}
                                    setProfile={setProfile}
                                    darkMode={darkMode}
                                    onToggleTheme={handleToggleTheme}
                                    fontFamily={fontFamily}
                                    setFontFamily={setFontFamily}
                                    activeColors={darkMode ? darkColors : lightColors}
                                    onChangeColor={handleChangeColor}
                                    onApplyPreset={handleApplyPreset}
                                    onResetColors={handleResetColors}
                                    onOpenGuide={() => handleTabChange('guide')}
                                />
                            )}
                            {activeTab === 'guide' && (
                                <UserGuide onNavigate={handleTabChange} />
                            )}
                        </main>
                        {activeTab !== 'landing' && activeTab !== 'settings' && activeTab !== 'guide' && (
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
                                onDeleteTask={handleDeleteUniversityTask}
                                onUpdateUniversityTask={handleUpdateUniversityTask}
                                subjectColorMap={dockSubjectColorMap}
                                shortSubjectLabel={shortDockSubject}
                            />
                        )}
                    </div>
                </div>
            )}
            <ScrollCue activeTab={activeTab} />


            {activeTab !== 'landing' && isNotificationsOpen && (
                <RemindersPanel
                    onClose={() => setIsNotificationsOpen(false)}
                    currentNamaz={currentNamazToPray}
                    namazStatusNote={namazStatusNote}
                    namazTimes={namazTimes}
                    onChangeNamazTime={(prayerName, time) =>
                        setNamazTimes((previous) => ({ ...previous, [prayerName]: time }))
                    }
                    subjectGroups={subjectGroups}
                    dailyCategories={dailyCategories}
                />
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
        </Suspense>
    );
}