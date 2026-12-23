import test from 'node:test';
import assert from 'node:assert/strict';
import {
    duplicateRoutineTask,
    resetRoutineTasksForDay,
    toggleRoutineTaskDone
} from '../src/features/dashboard/taskModel.js';

test('duplicating a daily task creates fresh IDs and resets completion state', () => {
    const original = {
        id: 8,
        text: 'Read',
        category: 'Learning New',
        done: true,
        completedOn: '2026-12-23',
        subtasks: [{
            id: '8-a',
            text: 'Chapter one',
            done: true,
            completedOn: '2026-12-23'
        }]
    };

    const copy = duplicateRoutineTask(original, 'copy-8');

    assert.equal(copy.id, 'copy-8');
    assert.equal(copy.text, 'Read (copy)');
    assert.equal(copy.category, original.category);
    assert.equal(copy.done, false);
    assert.equal(copy.completed, false);
    assert.equal(copy.completedOn, undefined);
    assert.notEqual(copy.subtasks[0].id, original.subtasks[0].id);
    assert.equal(copy.subtasks[0].done, false);
    assert.equal(copy.subtasks[0].completedOn, undefined);
    assert.equal(original.done, true);
});

test('daily routine completion is cleared when the day changes', () => {
    const tasks = [
        {
            id: 1,
            done: true,
            completed: true,
            completedOn: '2026-12-22',
            subtasks: [{ id: '1-a', done: true, completedOn: '2026-12-22' }]
        },
        { id: 2, done: true, completedOn: '2026-12-23' },
        { id: 3, completed: true }
    ];

    const reset = resetRoutineTasksForDay(tasks, '2026-12-23');

    assert.equal(reset[0].done, false);
    assert.equal(reset[0].completed, false);
    assert.equal(reset[0].completedOn, undefined);
    assert.equal(reset[0].subtasks[0].done, false);
    assert.equal(reset[1].done, true);
    assert.equal(reset[2].completed, false);
});

test('daily completion toggles record and clear the local day marker', () => {
    const completed = toggleRoutineTaskDone({ id: 1 }, '2026-12-23');
    assert.deepEqual(completed, {
        id: 1,
        done: true,
        completed: true,
        completedOn: '2026-12-23'
    });

    assert.deepEqual(toggleRoutineTaskDone(completed, '2026-12-23'), {
        id: 1,
        done: false,
        completed: false
    });
});
