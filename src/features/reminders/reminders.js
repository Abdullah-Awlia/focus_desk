import { daysBetween, toStartOfDay } from '../../utils/dates.js';
import { formatMinutesTo12h, parseHHMMToMinutes } from '../../utils/prayer.js';
import { hashSubjectAccent, shortDockSubject } from '../../utils/subjects.js';
import { isRoutineTaskDone } from '../dashboard/taskModel.js';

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

const formatNatureText = (natureKey, count) => {
    const cleanKey = String(natureKey || 'task').toLowerCase();
    const singular = NATURE_LABELS[cleanKey] || cleanKey;
    if (count === 1) return singular;
    return (
        NATURE_PLURALS[singular] ||
        (singular.endsWith('s') ? singular : `${singular}s`)
    );
};

export function buildReminders({ tasks, routineTasks, namazTimes, nowMinutes, todayDayStamp }) {
    const todayStart = toStartOfDay(todayDayStamp) || toStartOfDay(new Date());
    const bySubject = new Map();
    let uniAlertCount = 0;

    tasks.forEach((t) => {
        const dueDay = toStartOfDay(t.date);
        if (!dueDay) return;
        const diffDays = daysBetween(todayStart, dueDay);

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
        const subj = shortDockSubject(t.subject);
        const natureKey = String(t.badge || 'task').toLowerCase();

        if (!bySubject.has(subj)) {
            bySubject.set(subj, {
                subject: subj,
                color: hashSubjectAccent(subj),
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

    const subjectGroups = Array.from(bySubject.values()).map((group) => ({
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
        .filter((routineTask) => !isRoutineTaskDone(routineTask))
        .forEach((r) => {
            pendingDailyCount += 1;
            const cat = (r.category || 'Routine').trim();
            categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
        });

    const dailyCategories = Array.from(categoryCounts.entries()).map(([category, count]) => ({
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
        subjectGroups,
        dailyCategories,
        namazStatusNote: prayerNote,
        totalAlertsCount: uniAlertCount + pendingDailyCount + (hasPrayerAlert ? 1 : 0)
    };
}
