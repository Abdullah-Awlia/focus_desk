import React, { useState, useEffect, useRef } from 'react';
import Navbar from './Components/Navbar';
import Dashboard from './Components/Dashboard';
import Timetable from './Components/Timetable';
import CalendarView from './Components/CalendarView';
import CourseOutlineView from './Components/CourseOutlineView';
import FloatingActionButton from './Components/FloatingActionButton';
import UnifiedTaskModal from './Components/UnifiedTaskModal';
import DeleteConfirmModal from './Components/DeleteConfirmModal';
import DoneBasketDrawer from './Components/DoneBasketDrawer';
import GreetingBanner from './Components/GreetingBanner';
import Sidebar from './Components/Sidebar';
import LandingPage from './Components/LandingPage';
import AICommandTerminal from './Components/AICommandTerminal';

import {
    useAppEntranceAnimation,
    usePageTransitionAnimation,
    useAmbientLiveAnimations,
} from './animations/useFocusAnimations';
import { triggerConfettiBurst } from './animations/GsapInteractive';
import PageCurtain from './animations/PageCurtain';

export default function App() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [selectedCourse, setSelectedCourse] = useState('App. of Info. & Comm. Tech.');
    const [isDoneBasketOpen, setIsDoneBasketOpen] = useState(false);
    const [filterDays, setFilterDays] = useState(null);
    const [isAICommandOpen, setIsAICommandOpen] = useState(false);

    const [darkMode, setDarkMode] = useState(() => {
        return localStorage.getItem('focusdesk_dark_mode') === 'true';
    });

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
    const [curtainLiftCount, setCurtainLiftCount] = useState(0);
    const mainContentRef = useRef(null);
    const greetingBannerRef = useRef(null);

    useAppEntranceAnimation(appShellRef, !isCurtainActive);
    useAmbientLiveAnimations(appShellRef);
    usePageTransitionAnimation(mainContentRef, `${activeTab}-${selectedCourse}`);

    const [calendarModalDate, setCalendarModalDate] = useState(null);
    const handleOpenCalendarDayModal = (dateStr) => setCalendarModalDate(dateStr);
    const handleCloseCalendarDayModal = () => setCalendarModalDate(null);

    const [deleteModal, setDeleteModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: null,
    });

    const triggerDeleteConfirmation = (title, message, onConfirm) => {
        setDeleteModal({ isOpen: true, title, message, onConfirm });
    };

    const [unifiedModalState, setUnifiedModalState] = useState({
        isOpen: false,
        mode: 'university',
        initialDate: '',
        editingTask: null,
    });

    const [isDraggingTask, setIsDraggingTask] = useState(false);

    const isBackgroundBlurred = Boolean(
        calendarModalDate ||
        unifiedModalState.isOpen ||
        deleteModal.isOpen ||
        isDoneBasketOpen
    );

    const handleToggleTheme = (explicitMode) => {
        setIsCurtainActive(true);
        const newMode = typeof explicitMode === 'boolean' ? explicitMode : !darkMode;

        setTimeout(() => {
            setDarkMode(newMode);
            document.documentElement.setAttribute('data-theme', newMode ? 'dark' : 'light');
            localStorage.setItem('focusdesk_dark_mode', String(newMode));
        }, 280);
    };

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
        localStorage.setItem('focusdesk_dark_mode', String(darkMode));
    }, [darkMode]);

    useEffect(() => {
        const savedActive = localStorage.getItem('bs_cs_tasks');
        if (savedActive) {
            try { setTasks(JSON.parse(savedActive)); } catch (e) { }
        }

        const savedCompleted = localStorage.getItem('bs_cs_completed_tasks');
        if (savedCompleted) {
            try { setCompletedTasks(JSON.parse(savedCompleted)); } catch (e) { }
        }
    }, []);

    const handleSelectCourse = (courseLabel) => {
        setSelectedCourse(courseLabel);
        setActiveTab('courses');
    };

    const handleOpenUnifiedModal = (mode = 'university', initialDate = '', editingTask = null) => {
        setUnifiedModalState({ isOpen: true, mode, initialDate, editingTask });
    };

    const handleCloseUnifiedModal = () => {
        setUnifiedModalState((prev) => ({ ...prev, isOpen: false, editingTask: null }));
    };

    const handleSaveUniversityTask = (newTask, isEditing = false) => {
        const taskWithSubtasks = { subtasks: [], ...newTask };
        const updatedTasks = isEditing
            ? tasks.map((t) => (t.id === taskWithSubtasks.id ? taskWithSubtasks : t))
            : [taskWithSubtasks, ...tasks];
        setTasks(updatedTasks);
        localStorage.setItem('bs_cs_tasks', JSON.stringify(updatedTasks));
    };

    const handleSaveRoutineTask = (newRoutineTask) => {
        const routineWithSubtasks = { subtasks: [], ...newRoutineTask };
        const updatedRoutine = [routineWithSubtasks, ...routineTasks];
        setRoutineTasks(updatedRoutine);
        localStorage.setItem('focusdesk_google_tasks', JSON.stringify(updatedRoutine));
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

        localStorage.setItem('bs_cs_tasks', JSON.stringify(updatedActive));
        localStorage.setItem('bs_cs_completed_tasks', JSON.stringify(updatedCompleted));
    };

    const handleDropTaskIntoBasket = (taskId) => {
        const taskFound = tasks.find((t) => t.id === taskId);
        if (taskFound) {
            handleMarkTaskDone(taskFound);
        }
        setIsDoneBasketOpen(false);
        setIsDraggingTask(false);
    };

    const handleDeleteUniversityTask = (id) => {
        const taskToDelete = tasks.find((t) => t.id === id);
        triggerDeleteConfirmation(
            'Delete University Task',
            `Are you sure you want to delete "${taskToDelete ? taskToDelete.title : 'this task'}"?`,
            () => {
                const updatedTasks = tasks.filter((t) => t.id !== id);
                setTasks(updatedTasks);
                localStorage.setItem('bs_cs_tasks', JSON.stringify(updatedTasks));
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

            if (e.key === 'Escape' && !isAICommandOpen) {
                if (deleteModal.isOpen) {
                    setDeleteModal((prev) => ({ ...prev, isOpen: false }));
                } else if (calendarModalDate) {
                    handleCloseCalendarDayModal();
                } else if (unifiedModalState.isOpen) {
                    handleCloseUnifiedModal();
                } else if (isDoneBasketOpen) {
                    setIsDoneBasketOpen(false);
                }
                return;
            }

            if (isTyping || !e.altKey || e.ctrlKey || e.metaKey) return;

            const key = e.key.toLowerCase();

            switch (key) {
                case '1':
                    e.preventDefault();
                    setActiveTab('dashboard');
                    break;
                case '2':
                    e.preventDefault();
                    setActiveTab('timetable');
                    break;
                case '3':
                    e.preventDefault();
                    setActiveTab('calendar');
                    break;
                case '4':
                    e.preventDefault();
                    setActiveTab('courses');
                    break;
                case '0':
                    e.preventDefault();
                    setActiveTab('landing');
                    break;
                case 'c':
                    e.preventDefault();
                    handleOpenUnifiedModal('university', '', null);
                    break;
                case 'r':
                    e.preventDefault();
                    handleOpenUnifiedModal('routine', '', null);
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
        isAICommandOpen,
        deleteModal.isOpen,
        calendarModalDate,
        unifiedModalState.isOpen,
        isDoneBasketOpen,
        darkMode
    ]);

    return (
        <>
            {isCurtainActive && (
                <PageCurtain
                    onComplete={() => {
                        setIsCurtainActive(false);
                        setCurtainLiftCount((c) => c + 1);
                    }}
                />
            )}

            <AICommandTerminal
                tasks={tasks}
                setTasks={setTasks}
                routineTasks={routineTasks}
                setRoutineTasks={setRoutineTasks}
                completedTasks={completedTasks}
                setCompletedTasks={setCompletedTasks}
                onMarkDone={handleMarkTaskDone}
                onSelectCourse={handleSelectCourse}
                darkMode={darkMode}
                setDarkMode={handleToggleTheme}
                setActiveTab={setActiveTab}
                setSelectedCourse={setSelectedCourse}
                setFilterDays={setFilterDays}
                isOpenExternal={isAICommandOpen}
                setIsOpenExternal={setIsAICommandOpen}
            />

            {activeTab === 'landing' ? (
                <LandingPage
                    onLaunchApp={() => setActiveTab('dashboard')}
                    darkMode={darkMode}
                    setDarkMode={() => handleToggleTheme()}
                />
            ) : (
                <div
                    ref={appShellRef}
                    className={`app-shell-container ${isBackgroundBlurred ? 'is-background-blurred' : ''}`}
                    style={{ minHeight: '100vh', width: '100%', display: 'flex', alignItems: 'stretch' }}
                >
                    <div className="sidebar-container">
                        <Sidebar
                            activeTab={activeTab}
                            selectedCourse={selectedCourse}
                            darkMode={darkMode}
                            setDarkMode={() => handleToggleTheme()}
                            onSelectCourse={handleSelectCourse}
                            onOpenAbout={() => setActiveTab('landing')}
                        />
                    </div>

                    <div
                        className="app-workspace-shell"
                        style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}
                    >
                        <div className="navbar-container">
                            <Navbar
                                activeTab={activeTab}
                                setActiveTab={setActiveTab}
                                onToggleDoneBasket={() => setIsDoneBasketOpen((prev) => !prev)}
                                completedCount={completedTasks.length}
                                onOpenAICommand={() => setIsAICommandOpen(true)}
                                isAICommandOpen={isAICommandOpen}
                            />
                        </div>

                        <div ref={greetingBannerRef} className="greeting-banner">
                            <GreetingBanner curtainLiftCount={curtainLiftCount} />
                        </div>

                        <main ref={mainContentRef} className="page-content-shell">
                            {activeTab === 'dashboard' && (
                                <Dashboard
                                    tasks={tasks}
                                    setTasks={setTasks}
                                    routineTasks={routineTasks}
                                    setRoutineTasks={setRoutineTasks}
                                    onMarkDone={handleMarkTaskDone}
                                    onOpenUnifiedModal={handleOpenUnifiedModal}
                                    onEditTask={(task) => handleOpenUnifiedModal('university', '', task)}
                                    triggerDeleteConfirmation={triggerDeleteConfirmation}
                                    onDragStart={() => setIsDraggingTask(true)}
                                    onDragEnd={() => setIsDraggingTask(false)}
                                    filterDays={filterDays}
                                    setFilterDays={setFilterDays}
                                />
                            )}
                            {activeTab === 'timetable' && <Timetable />}
                            {activeTab === 'courses' && <CourseOutlineView selectedCourseLabel={selectedCourse} />}
                            {activeTab === 'calendar' && (
                                <CalendarView tasks={tasks} onDayClick={handleOpenCalendarDayModal} />
                            )}
                        </main>

                        <FloatingActionButton
                            isModalOpen={unifiedModalState.isOpen}
                            modalMode={unifiedModalState.mode}
                            onOpenModal={handleOpenUnifiedModal}
                        />
                    </div>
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

            <UnifiedTaskModal
                isOpen={Boolean(calendarModalDate) || unifiedModalState.isOpen}
                onClose={calendarModalDate ? handleCloseCalendarDayModal : handleCloseUnifiedModal}
                initialMode={unifiedModalState.mode}
                initialDate={unifiedModalState.initialDate}
                calendarDate={calendarModalDate}
                editingTask={unifiedModalState.editingTask}
                tasks={tasks}
                onSaveUniversityTask={handleSaveUniversityTask}
                onSaveRoutineTask={handleSaveRoutineTask}
                onMarkDone={handleMarkTaskDone}
                onDeleteTask={handleDeleteUniversityTask}
            />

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