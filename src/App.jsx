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

import {
    useAppEntranceAnimation,
    usePageTransitionAnimation,
    useAmbientLiveAnimations,
} from './animations/useFocusAnimations';
import { triggerConfettiBurst } from './animations/GsapInteractive';
import PageCurtain from './animations/PageCurtain';
import WelcomeTopBanner from './animations/WelcomeTopBanner';

export default function App() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [selectedCourse, setSelectedCourse] = useState('App. of Info. & Comm. Tech.');
    const [isDoneBasketOpen, setIsDoneBasketOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(() => {
        return localStorage.getItem('focusdesk_dark_mode') === 'true';
    });

    // Unified Curtain State (Triggers on refresh and theme changes)
    const [isCurtainActive, setIsCurtainActive] = useState(true);

    const appShellRef = useRef(null);
    const mainContentRef = useRef(null);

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

    // Theme Switcher with Shutter/Curtain Drop & Up
    const handleToggleTheme = () => {
        setIsCurtainActive(true);
        const newMode = !darkMode;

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
        const updatedTasks = isEditing
            ? tasks.map((t) => (t.id === newTask.id ? newTask : t))
            : [newTask, ...tasks];
        setTasks(updatedTasks);
        localStorage.setItem('bs_cs_tasks', JSON.stringify(updatedTasks));
    };

    const handleSaveRoutineTask = (newRoutineTask) => {
        const updatedRoutine = [newRoutineTask, ...routineTasks];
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

    const [isDraggingTask, setIsDraggingTask] = useState(false);

    return (
        <>
            {/* Cinematic Shutter Curtain */}
            {isCurtainActive && (
                <PageCurtain onComplete={() => setIsCurtainActive(false)} />
            )}

            {activeTab === 'landing' ? (
                <LandingPage
                    onLaunchApp={() => setActiveTab('dashboard')}
                    darkMode={darkMode}
                    setDarkMode={handleToggleTheme}
                />
            ) : (
                <div
                    ref={appShellRef}
                    className="app-shell-container"
                    style={{ minHeight: '100vh', width: '100%', display: 'flex', alignItems: 'stretch' }}
                >
                    <WelcomeTopBanner
                        isReady={!isCurtainActive}
                        userName="Muhammad Abdullah s/o Awlia Khan"
                    />

                    <div className="sidebar-container">
                        <Sidebar
                            activeTab={activeTab}
                            selectedCourse={selectedCourse}
                            darkMode={darkMode}
                            setDarkMode={handleToggleTheme}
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
                                onToggleDoneBasket={() => setIsDoneBasketOpen(!isDoneBasketOpen)}
                                completedCount={completedTasks.length}
                            />
                        </div>

                        <div className="greeting-banner">
                            <GreetingBanner />
                        </div>

                        <main ref={mainContentRef} style={{ padding: '12px 0', flex: 1 }}>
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

                        <UnifiedTaskModal
                            isOpen={Boolean(calendarModalDate) || unifiedModalState.isOpen}
                            onClose={calendarModalDate ? handleCloseCalendarDayModal : handleCloseUnifiedModal}
                            initialMode={unifiedModalState.mode}
                            initialDate={calendarModalDate || unifiedModalState.initialDate}
                            calendarDate={calendarModalDate}
                            editingTask={unifiedModalState.editingTask}
                            tasks={tasks}
                            onSaveUniversityTask={handleSaveUniversityTask}
                            onSaveRoutineTask={handleSaveRoutineTask}
                            onMarkDone={handleMarkTaskDone}
                            onDeleteTask={(id) => {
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
                            }}
                        />

                        <DeleteConfirmModal
                            isOpen={deleteModal.isOpen}
                            title={deleteModal.title}
                            message={deleteModal.message}
                            onConfirm={deleteModal.onConfirm}
                            onClose={() => setDeleteModal((prev) => ({ ...prev, isOpen: false }))}
                        />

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
                    </div>
                </div>
            )}
        </>
    );
}