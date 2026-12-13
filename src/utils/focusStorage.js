export const STORAGE_KEYS = {
    TASKS: 'focusdesk_uni_tasks',
    COMPLETED_TASKS: 'focusdesk_completed_tasks',
    ROUTINE_TASKS: 'focusdesk_routine_tasks',
    SUBJECTS: 'focusdesk_uni_subjects',
    NATURES: 'focusdesk_uni_natures',
    PRIORITIES: 'focusdesk_uni_priorities',
    ROUTINE_CATEGORIES: 'focusdesk_routine_categories',
    DARK_MODE: 'focusdesk_dark_mode',
};

const LEGACY_KEYS = {
    [STORAGE_KEYS.TASKS]: ['bs_cs_tasks'],
    [STORAGE_KEYS.COMPLETED_TASKS]: ['bs_cs_completed_tasks'],
    [STORAGE_KEYS.ROUTINE_TASKS]: ['focusdesk_google_tasks'],
};

const SYNC_EVENT = 'focusdesk:storage-sync';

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
        localStorage.setItem(key, JSON.stringify(value));
        window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { key, value } }));
    } catch {
        // Ignore storage write failures (e.g., quota or privacy mode)
    }
}

export function removeStorage(key) {
    try {
        localStorage.removeItem(key);
        if (LEGACY_KEYS[key]) {
            LEGACY_KEYS[key].forEach((oldKey) => localStorage.removeItem(oldKey));
        }
        window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { key, value: null } }));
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
        window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { key, value: String(value) } }));
    } catch {
        // Ignore storage write failures
    }
}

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