export const BACKUP_FORMAT = 'focusdesk-backup';
export const BACKUP_VERSION = 1;

const isAppStorageKey = (key) =>
    key.startsWith('focusdesk_') ||
    key === 'bs_cs_tasks' ||
    key === 'bs_cs_completed_tasks';

export function createBackup(storage = globalThis.localStorage, exportedAt = new Date().toISOString()) {
    if (!storage) throw new Error('Browser storage is not available.');

    const data = {};
    for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index);
        if (key && isAppStorageKey(key)) {
            data[key] = storage.getItem(key);
        }
    }

    return {
        format: BACKUP_FORMAT,
        version: BACKUP_VERSION,
        exportedAt,
        data
    };
}

export function parseBackup(contents) {
    let backup;
    try {
        backup = JSON.parse(contents);
    } catch {
        throw new Error('The selected file is not valid JSON.');
    }

    if (
        !backup ||
        backup.format !== BACKUP_FORMAT ||
        backup.version !== BACKUP_VERSION ||
        !backup.data ||
        typeof backup.data !== 'object' ||
        Array.isArray(backup.data)
    ) {
        throw new Error('This is not a supported FocusDesk backup.');
    }

    for (const [key, value] of Object.entries(backup.data)) {
        if (!isAppStorageKey(key) || typeof value !== 'string') {
            throw new Error('The backup contains unsupported or invalid app data.');
        }
    }

    return backup;
}

export function restoreBackup(storage, backup) {
    if (!storage) throw new Error('Browser storage is not available.');

    const previousData = {};
    for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index);
        if (key && isAppStorageKey(key)) {
            previousData[key] = storage.getItem(key);
        }
    }

    try {
        Object.keys(previousData).forEach((key) => storage.removeItem(key));
        Object.entries(backup.data).forEach(([key, value]) => storage.setItem(key, value));
    } catch (error) {
        try {
            Object.keys(previousData).forEach((key) => storage.removeItem(key));
            Object.entries(previousData).forEach(([key, value]) => storage.setItem(key, value));
        } catch (rollbackError) {
            throw new Error('Restore failed and the previous browser data could not be fully recovered.', {
                cause: rollbackError
            });
        }
        throw new Error('Restore failed. Your previous browser data has been kept.', { cause: error });
    }
}
