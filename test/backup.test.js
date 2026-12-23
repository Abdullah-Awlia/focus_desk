import test from 'node:test';
import assert from 'node:assert/strict';
import { createBackup, parseBackup, restoreBackup } from '../src/utils/backup.js';

class MemoryStorage {
    values = new Map();

    get length() {
        return this.values.size;
    }

    key(index) {
        return Array.from(this.values.keys())[index] ?? null;
    }

    getItem(key) {
        return this.values.get(key) ?? null;
    }

    setItem(key, value) {
        this.values.set(key, String(value));
    }

    removeItem(key) {
        this.values.delete(key);
    }
}

test('backup exports only FocusDesk and legacy task keys', () => {
    const storage = new MemoryStorage();
    storage.setItem('focusdesk_uni_subjects', '["Math"]');
    storage.setItem('focusdesk_notes', '[{"id":"note-1"}]');
    storage.setItem('focusdesk_dashboard_sticky_note', 'Remember the reading');
    storage.setItem('bs_cs_tasks', '[]');
    storage.setItem('other-app-token', 'private');

    const backup = createBackup(storage, '2026-12-23T00:00:00.000Z');

    assert.deepEqual(backup.data, {
        focusdesk_uni_subjects: '["Math"]',
        focusdesk_notes: '[{"id":"note-1"}]',
        focusdesk_dashboard_sticky_note: 'Remember the reading',
        bs_cs_tasks: '[]'
    });
});

test('backup parser rejects invalid data before it can be restored', () => {
    assert.throws(() => parseBackup('{'), /valid JSON/);
    assert.throws(
        () => parseBackup(JSON.stringify({ format: 'focusdesk-backup', version: 1, data: { token: 'x' } })),
        /unsupported or invalid/
    );
});

test('restore replaces app keys while preserving other browser data', () => {
    const storage = new MemoryStorage();
    storage.setItem('focusdesk_old_setting', 'old');
    storage.setItem('unrelated-key', 'keep');
    const backup = parseBackup(JSON.stringify({
        format: 'focusdesk-backup',
        version: 1,
        data: { focusdesk_dark_mode: 'true', bs_cs_tasks: '[]' }
    }));

    restoreBackup(storage, backup);

    assert.equal(storage.getItem('focusdesk_old_setting'), null);
    assert.equal(storage.getItem('focusdesk_dark_mode'), 'true');
    assert.equal(storage.getItem('bs_cs_tasks'), '[]');
    assert.equal(storage.getItem('unrelated-key'), 'keep');
});
