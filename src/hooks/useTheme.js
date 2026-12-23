import { useCallback, useEffect, useState } from 'react';
import {
    COLOR_SCHEMA_VERSION,
    DEFAULT_DARK_TOKENS,
    DEFAULT_LIGHT_TOKENS
} from '../constants/theme';
import { readJson } from '../utils/focusStorage';

function loadSavedPalette(storageKey, defaultTokens) {
    try {
        const version = localStorage.getItem(`${storageKey}_ver`);
        if (version !== COLOR_SCHEMA_VERSION) return { ...defaultTokens };
        return { ...defaultTokens, ...readJson(storageKey, {}) };
    } catch {
        return { ...defaultTokens };
    }
}

function applyThemeTokens(isDarkMode, lightPal, darkPal) {
    const root = document.documentElement;
    root.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');

    const palette = isDarkMode ? darkPal : lightPal;
    root.style.setProperty('--bg-main', palette.bgMain);
    root.style.setProperty('--bg-card', palette.bgCard);
    root.style.setProperty('--text-heading', palette.textHeading);
    root.style.setProperty('--text-muted', palette.textMuted);
    root.style.setProperty('--accent-primary', palette.accentPrimary);
    root.style.setProperty('--accent-hover', palette.accentPrimary);
    root.style.setProperty('--bg-hover', palette.bgHover);
    root.style.setProperty('--bg-active', palette.bgActive);
    root.style.setProperty('--icon-color', palette.iconColor);

    root.style.setProperty(
        '--soft-tint-uni',
        isDarkMode ? 'rgba(59, 130, 246, 0.09)' : 'rgba(37, 99, 235, 0.05)'
    );
    root.style.setProperty(
        '--soft-tint-routine',
        isDarkMode ? 'rgba(20, 184, 166, 0.09)' : 'rgba(13, 148, 136, 0.05)'
    );
    root.style.setProperty(
        '--soft-tint-namaz',
        isDarkMode ? 'rgba(16, 185, 129, 0.11)' : 'rgba(5, 150, 105, 0.07)'
    );
    root.style.setProperty(
        '--soft-tint-alert',
        isDarkMode ? 'rgba(245, 158, 11, 0.12)' : 'rgba(217, 119, 6, 0.07)'
    );
}

export function useTheme() {
    const [darkMode, setDarkMode] = useState(() => {
        try {
            return localStorage.getItem('focusdesk_dark_mode') === 'true';
        } catch {
            return false;
        }
    });

    const [lightColors, setLightColors] = useState(() =>
        loadSavedPalette('focusdesk_light_colors', DEFAULT_LIGHT_TOKENS)
    );

    const [darkColors, setDarkColors] = useState(() =>
        loadSavedPalette('focusdesk_dark_colors', DEFAULT_DARK_TOKENS)
    );

    useEffect(() => {
        applyThemeTokens(darkMode, lightColors, darkColors);
        try {
            localStorage.setItem('focusdesk_dark_mode', String(darkMode));
            localStorage.setItem('focusdesk_light_colors', JSON.stringify(lightColors));
            localStorage.setItem('focusdesk_light_colors_ver', COLOR_SCHEMA_VERSION);
            localStorage.setItem('focusdesk_dark_colors', JSON.stringify(darkColors));
            localStorage.setItem('focusdesk_dark_colors_ver', COLOR_SCHEMA_VERSION);
        } catch { /* ignore */ }
    }, [darkMode, lightColors, darkColors]);

    const handleToggleTheme = useCallback((explicitMode) => {
        const nextDark = typeof explicitMode === 'boolean' ? explicitMode : !darkMode;
        setDarkMode((current) => {
            const resolved = typeof explicitMode === 'boolean' ? explicitMode : !current;
            applyThemeTokens(resolved, lightColors, darkColors);
            try {
                localStorage.setItem('focusdesk_dark_mode', String(resolved));
            } catch { /* ignore */ }
            return resolved;
        });
        return nextDark;
    }, [darkMode, lightColors, darkColors]);

    const handleChangeColor = useCallback((tokenKey, hexValue) => {
        if (darkMode) {
            setDarkColors((prev) => ({ ...prev, [tokenKey]: hexValue }));
        } else {
            setLightColors((prev) => ({ ...prev, [tokenKey]: hexValue }));
        }
    }, [darkMode]);

    const handleApplyPreset = useCallback((tokens) => {
        if (!darkMode) {
            setLightColors({ ...DEFAULT_LIGHT_TOKENS, ...tokens });
        }
    }, [darkMode]);

    const handleResetColors = useCallback(() => {
        if (darkMode) {
            setDarkColors({ ...DEFAULT_DARK_TOKENS });
            try {
                localStorage.setItem('focusdesk_dark_colors', JSON.stringify(DEFAULT_DARK_TOKENS));
                localStorage.setItem('focusdesk_dark_colors_ver', COLOR_SCHEMA_VERSION);
            } catch { /* ignore */ }
        } else {
            setLightColors({ ...DEFAULT_LIGHT_TOKENS });
            try {
                localStorage.setItem('focusdesk_light_colors', JSON.stringify(DEFAULT_LIGHT_TOKENS));
                localStorage.setItem('focusdesk_light_colors_ver', COLOR_SCHEMA_VERSION);
            } catch { /* ignore */ }
        }
    }, [darkMode]);

    return {
        darkMode,
        lightColors,
        darkColors,
        handleToggleTheme,
        handleChangeColor,
        handleApplyPreset,
        handleResetColors
    };
}
