import React, { useState, useEffect, useRef } from 'react';
import Navbar from './Components/Navbar';
import Sidebar from './Components/Sidebar';
import Dashboard from './Components/Dashboard';
import Timetable from './Components/Timetable';
import CalendarView from './Components/CalendarView';
import CourseOutlineView from './Components/CourseOutlineView';
import DoneBasketDrawer from './Components/DoneBasketDrawer';
import DeleteConfirmModal from './Components/DeleteConfirmModal';
import LandingPage from './Components/LandingPage';
import AICommandTerminal from './Components/AICommandTerminal';

import {
    useAppEntranceAnimation,
    usePageTransitionAnimation,
    useAmbientLiveAnimations,
} from './animations/useFocusAnimations';
import { triggerConfettiBurst } from './animations/GsapInteractive';
import PageCurtain from './animations/PageCurtain';

const SIDEBAR_COLLAPSED_STORAGE_KEY = 'focusdesk_sidebar_collapsed';

const readSidebarCollapsed = () => {
    try {
        return localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === 'true';
    } catch {
        return false;
    }
};

export default function App() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [selectedCourse, setSelectedCourse] = useState('App. of Info. & Comm. Tech.');
    const [isDoneBasketOpen, setIsDoneBasketOpen] = useState(false);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(readSidebarCollapsed);
    const [filterDays, setFilterDays] = useState(null);
    const [isAICommandOpen, setIsAICommandOpen] = useState(false);
    const [quickFocusTrigger, setQuickFocusTrigger] = useState(0);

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
        if (nextTab !== 'dashboard') {
            setIsDoneBasketOpen(false);
        }
    };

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
        try {
            localStorage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, String(isSidebarCollapsed));
        } catch {
            // ignore
        }
    }, [isSidebarCollapsed]);

    useEffect(() => {
        const savedActive = localStorage.getItem('bs_cs_tasks');
        if (savedActive) {
            try {
                setTasks(JSON.parse(savedActive));
            } catch {
                // ignore
            }
        }

        const savedCompleted = localStorage.getItem('bs_cs_completed_tasks');
        if (savedCompleted) {
            try {
                setCompletedTasks(JSON.parse(savedCompleted));
            } catch {
                // ignore
            }
        }
    }, []);

    const handleSelectCourse = (courseLabel) => {
        setSelectedCourse(courseLabel);
        setIsDoneBasketOpen(false);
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

        localStorage.setItem('bs_cs_tasks', JSON.stringify(updatedActive));
        localStorage.setItem('bs_cs_completed_tasks', JSON.stringify(updatedCompleted));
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
                    setActiveTab('dashboard');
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
    }, [isAICommandOpen, deleteModal.isOpen, isDoneBasketOpen, darkMode]);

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
                    className={`app-shell-container ${isBackgroundBlurred ? 'is-background-blurred' : ''} ${isSidebarCollapsed ? 'is-sidebar-collapsed' : ''}`}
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
                                onToggleDoneBasket={() => {
                                    setActiveTab('dashboard');
                                    setIsDoneBasketOpen((prev) => !prev);
                                }}
                                completedCount={completedTasks.length}
                                onOpenAICommand={() => setIsAICommandOpen(true)}
                                isAICommandOpen={isAICommandOpen}
                            />
                        </div>

                        <div className="app-body-layout">
                            <Sidebar
                                activeTab={activeTab}
                                selectedCourse={selectedCourse}
                                darkMode={darkMode}
                                setDarkMode={() => handleToggleTheme()}
                                onSelectCourse={handleSelectCourse}
                                onOpenAbout={() => handleTabChange('landing')}
                                isCollapsed={isSidebarCollapsed}
                                setIsCollapsed={setIsSidebarCollapsed}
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
                                        isSidebarCollapsed={isSidebarCollapsed}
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
                            </main>
                        </div>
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

            {isAICommandOpen && (
                <AICommandTerminal
                    isOpen={isAICommandOpen}
                    onClose={() => setIsAICommandOpen(false)}
                    tasks={tasks}
                    setTasks={setTasks}
                    routineTasks={routineTasks}
                    setRoutineTasks={setRoutineTasks}
                    onMarkTaskDone={handleMarkTaskDone}
                    onNavigateTab={handleTabChange}
                    onSelectCourse={handleSelectCourse}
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