import {
    ClipboardCheck,
    HelpCircle,
    RefreshCw,
    GraduationCap,
    Presentation,
    FolderGit2,
    FlaskConical,
    Mic,
    Wrench,
    BookOpen,
    Search,
    Microscope,
    Tag
} from 'lucide-react';
import { daysBetween, formatDisplayDate, getDayStamp, toStartOfDay } from '../../utils/dates.js';
import { DEFAULT_SUBJECTS } from '../../utils/subjects.js';

export { DEFAULT_SUBJECTS };

export const DEFAULT_NATURE_OPTIONS = [
    { label: 'Assignment', value: 'assignment', iconName: 'assignment' },
    { label: 'Quiz', value: 'quiz', iconName: 'quiz' },
    { label: 'Revise', value: 'revise', iconName: 'revise' },
    { label: 'Exam', value: 'exam', iconName: 'exam' },
    { label: 'Presentation', value: 'presentation', iconName: 'presentation' },
    { label: 'Project', value: 'project', iconName: 'project' },
    { label: 'Lab', value: 'lab', iconName: 'lab' },
    { label: 'Seminar', value: 'seminar', iconName: 'seminar' },
    { label: 'Workshop', value: 'workshop', iconName: 'workshop' },
    { label: 'Reading', value: 'reading', iconName: 'reading' },
    { label: 'Research', value: 'research', iconName: 'research' },
    { label: 'Practical', value: 'practical', iconName: 'practical' }
];

export const DEFAULT_PRIORITY_OPTIONS = [
    { label: 'Now', value: 'now' },
    { label: 'High', value: 'high' },
    { label: 'Medium', value: 'medium' },
    { label: 'Low', value: 'low' }
];

export const DEFAULT_ROUTINE_CATEGORIES = [
    'Development',
    'Leadership',
    'Learning New',
    'Writing Diary',
    'Praying Namaz',
    'Reminder',
    'Think'
];

export const ALL_ROUTINE_CATEGORIES_FILTER = '';

export const isRoutineTaskDone = (task, dayStamp = getDayStamp()) =>
    Boolean(task?.done || task?.completed) &&
    (!task.completedOn || task.completedOn === dayStamp);
export const toggleRoutineTaskDone = (task, dayStamp = getDayStamp()) => {
    const done = !isRoutineTaskDone(task, dayStamp);
    if (done) return { ...task, done: true, completed: true, completedOn: dayStamp };

    const { completedOn, ...remainingTask } = task;
    return { ...remainingTask, done: false, completed: false };
};

export const duplicateRoutineTask = (task, duplicateId = `${task.id}-copy-${Date.now()}`) => ({
    ...task,
    id: duplicateId,
    text: `${task.text} (copy)`,
    done: false,
    completed: false,
    completedOn: undefined,
    subtasks: (Array.isArray(task.subtasks) ? task.subtasks : []).map((subtask, index) => ({
        ...subtask,
        id: `${duplicateId}-subtask-${index + 1}`,
        done: false,
        completed: false,
        completedOn: undefined
    }))
});

export const resetRoutineTasksForDay = (tasks, dayStamp = getDayStamp()) => {
    let changed = false;
    const resetCompletion = (item) => {
        if (!item || typeof item !== 'object') return item;
        const hasCompletion = Boolean(item.done || item.completed);
        const hasStaleMarker = item.completedOn && item.completedOn !== dayStamp;
        if ((!hasCompletion || item.completedOn === dayStamp) && !hasStaleMarker) return item;

        changed = true;
        const { completedOn, ...remainingItem } = item;
        if (!hasCompletion) return remainingItem;
        return {
            ...remainingItem,
            done: false,
            ...(Object.prototype.hasOwnProperty.call(item, 'completed')
                ? { completed: false }
                : {})
        };
    };

    const nextTasks = tasks.map((task) => {
        if (!task || typeof task !== 'object') return task;
        const nextTask = resetCompletion(task);
        if (!Array.isArray(task.subtasks)) return nextTask;

        const nextSubtasks = task.subtasks.map(resetCompletion);
        if (nextSubtasks.every((subtask, index) => subtask === task.subtasks[index])) {
            return nextTask;
        }
        changed = true;
        return { ...nextTask, subtasks: nextSubtasks };
    });

    return changed ? nextTasks : tasks;
};

export const DEADLINE_FILTER_OPTIONS = [
    { label: 'Any Date', value: 'all_dates' },
    { label: 'Overdue', value: 'last_date' },
    { label: 'Today', value: 'current_date' },
    { label: '7 Days', value: 'next_7_days' },
    { label: '14 Days', value: 'next_14_days' }
];

export const SORT_OPTIONS = [
    { label: 'Soonest Due', value: 'deadline_asc' },
    { label: 'Latest Due', value: 'deadline_desc' },
    { label: 'Priority High-Low', value: 'priority_desc' },
    { label: 'Priority Low-High', value: 'priority_asc' }
];

export const autoResizeTextarea = (el) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(el.scrollHeight, 36)}px`;
};

export const getDaysLeftFromDeadline = (deadlineStr, todayDay = toStartOfDay(new Date())) => {
    const dueDay = toStartOfDay(deadlineStr);
    return daysBetween(todayDay, dueDay);
};

export const formatDaysLeftReminder = (daysLeft) => {
    if (daysLeft === null || daysLeft === undefined) return '';
    if (daysLeft < 0) return `${Math.abs(daysLeft)}d overdue`;
    if (daysLeft === 0) return 'due today';
    if (daysLeft === 1) return '1d left';
    return `${daysLeft}d left`;
};

export const computeDynamicPriority = (task, availablePriorities = DEFAULT_PRIORITY_OPTIONS, todayDay = toStartOfDay(new Date())) => {
    const fallbackSlug = availablePriorities[0]?.value || 'medium';
    const manual = (task.priority || '').toLowerCase();
    if (task.priorityLocked && manual) return manual;

    const daysLeft = getDaysLeftFromDeadline(task.date, todayDay);
    if (daysLeft === null) return manual || fallbackSlug;

    const hasPriority = (slug) => availablePriorities.some((p) => p.value === slug);

    if (daysLeft <= 0 && hasPriority('now')) return 'now';
    if (daysLeft <= 2 && hasPriority('high')) return 'high';
    if (daysLeft <= 7 && hasPriority('medium')) return 'medium';
    if (daysLeft > 7 && hasPriority('low')) return 'low';

    return manual || fallbackSlug;
};

export const applyUniversityTaskDraft = (
    task,
    draft,
    availablePriorities = DEFAULT_PRIORITY_OPTIONS
) => {
    const title = String(draft?.title || '').trim();
    if (!title) return task;

    const date = formatDisplayDate(toStartOfDay(draft.date) || new Date());
    const priority = draft.priorityLocked
        ? draft.priority
        : computeDynamicPriority({ date }, availablePriorities);

    return {
        ...task,
        title,
        subject: draft.subject || task.subject,
        badge: draft.badge || task.badge,
        priority: priority || 'medium',
        priorityLocked: Boolean(draft.priorityLocked),
        date
    };
};

export const getPriorityRank = (slug, availablePriorities = DEFAULT_PRIORITY_OPTIONS) => {
    const clean = String(slug || 'medium').toLowerCase();
    const idx = availablePriorities.findIndex((p) => p.value === clean);
    if (idx !== -1) {
        return availablePriorities.length - idx;
    }
    if (clean === 'now') return 100;
    if (clean === 'high') return 80;
    if (clean === 'medium') return 60;
    if (clean === 'low') return 40;
    return 50;
};

export const matchesDaysFilter = (diffDays, filterMode) => {
    if (!filterMode || filterMode === 'all_dates') return true;
    if (diffDays === null || diffDays === undefined) return false;

    switch (filterMode) {
        case 'last_date':
            return diffDays < 0;
        case 'current_date':
            return diffDays === 0;
        case 'due_soon_48h':
            return diffDays >= 0 && diffDays <= 2;
        case 'next_7_days':
            return diffDays >= 0 && diffDays <= 7;
        case 'next_14_days':
            return diffDays >= 0 && diffDays <= 14;
        default:
            return true;
    }
};

export const getNatureIcon = (iconName) => {
    switch (iconName) {
        case 'assignment': return ClipboardCheck;
        case 'quiz': return HelpCircle;
        case 'revise': return RefreshCw;
        case 'exam': return GraduationCap;
        case 'presentation': return Presentation;
        case 'project': return FolderGit2;
        case 'lab': return FlaskConical;
        case 'seminar': return Mic;
        case 'workshop': return Wrench;
        case 'reading': return BookOpen;
        case 'research': return Search;
        case 'practical': return Microscope;
        default: return Tag;
    }
};
