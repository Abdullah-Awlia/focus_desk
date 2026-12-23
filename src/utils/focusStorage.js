export const STORAGE_KEYS = {
    TASKS: 'focusdesk_uni_tasks',
    COMPLETED_TASKS: 'focusdesk_completed_tasks',
    ROUTINE_TASKS: 'focusdesk_routine_tasks',
    SUBJECTS: 'focusdesk_uni_subjects',
    NATURES: 'focusdesk_uni_natures',
    PRIORITIES: 'focusdesk_uni_priorities',
    ROUTINE_CATEGORIES: 'focusdesk_routine_categories',
    NOTES: 'focusdesk_notes',
    DASHBOARD_STICKY_NOTE: 'focusdesk_dashboard_sticky_note',
    DARK_MODE: 'focusdesk_dark_mode'
};

const LEGACY_KEYS = {
    [STORAGE_KEYS.TASKS]: ['bs_cs_tasks'],
    [STORAGE_KEYS.COMPLETED_TASKS]: ['bs_cs_completed_tasks'],
    [STORAGE_KEYS.ROUTINE_TASKS]: ['focusdesk_google_tasks'],
};

const SYNC_EVENT = 'focusdesk:storage-sync';

function dispatchSync(key, value) {
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { key, value } }));
    }
}

export function readStorage(key, fallback) {
    try {
        let raw = localStorage.getItem(key);

        if (raw === null && LEGACY_KEYS[key]) {
            for (const oldKey of LEGACY_KEYS[key]) {
                const legacyVal = localStorage.getItem(oldKey);
                if (legacyVal !== null) {
                    raw = legacyVal;
                    localStorage.setItem(key, legacyVal);
                    break;
                }
            }
        }

        if (raw === null) return fallback;
        const parsed = JSON.parse(raw);
        return parsed ?? fallback;
    } catch {
        return fallback;
    }
}

export function writeStorage(key, value) {
    try {
        const serialized = JSON.stringify(value);
        localStorage.setItem(key, serialized);
        (LEGACY_KEYS[key] || []).forEach((legacyKey) => localStorage.setItem(legacyKey, serialized));
        dispatchSync(key, value);
    } catch {
        // Ignore storage write failures (e.g., quota or privacy mode).
    }
}

export function removeStorage(key) {
    try {
        localStorage.removeItem(key);
        if (LEGACY_KEYS[key]) {
            LEGACY_KEYS[key].forEach((oldKey) => localStorage.removeItem(oldKey));
        }
        dispatchSync(key, null);
    } catch {
        // Ignore storage remove failures
    }
}

export function readStringStorage(key, fallback = '') {
    try {
        const val = localStorage.getItem(key);
        return val !== null ? val : fallback;
    } catch {
        return fallback;
    }
}

export function writeStringStorage(key, value) {
    try {
        localStorage.setItem(key, String(value));
        dispatchSync(key, String(value));
    } catch {
        // Ignore storage write failures
    }
}

export const readJson = readStorage;
export const readArray = (key, fallback = []) => {
    const value = readStorage(key, fallback);
    return Array.isArray(value) ? value : fallback;
};
export const writeJson = writeStorage;
export const readString = readStringStorage;
export const writeString = writeStringStorage;

export function subscribeStorage(keys, onChange) {
    const watched = new Set(Array.isArray(keys) ? keys : [keys]);

    const handleCustomSync = (event) => {
        const key = event.detail?.key;
        if (key && watched.has(key)) {
            onChange(key, event.detail.value);
        }
    };

    const handleNativeStorage = (event) => {
        if (!event.key || watched.has(event.key)) {
            onChange(event.key, readStorage(event.key, null));
        }
    };

    window.addEventListener(SYNC_EVENT, handleCustomSync);
    window.addEventListener('storage', handleNativeStorage);

    return () => {
        window.removeEventListener(SYNC_EVENT, handleCustomSync);
        window.removeEventListener('storage', handleNativeStorage);
    };
}