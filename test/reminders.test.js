import test from 'node:test';
import assert from 'node:assert/strict';
import { buildReminders } from '../src/features/reminders/reminders.js';
import { toggleRoutineTaskDone } from '../src/features/dashboard/taskModel.js';

test('completed daily tasks are excluded from reminder groups and badge totals', () => {
    const result = buildReminders({
        tasks: [],
        routineTasks: [
            { id: 1, category: 'Study', done: true },
            { id: 2, category: 'Study', completed: true },
            { id: 3, category: 'Study', done: false }
        ],
        namazTimes: {},
        nowMinutes: 600,
        todayDayStamp: '2026-12-23'
    });

    assert.deepEqual(result.dailyCategories, [{ category: 'Study', count: 1 }]);
    assert.equal(result.totalAlertsCount, 1);
});

test('toggling a legacy completed task clears both completion flags', () => {
    assert.deepEqual(
        toggleRoutineTaskDone({ id: 1, completed: true }),
        { id: 1, completed: false, done: false }
    );
});
