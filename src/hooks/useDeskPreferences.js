import { useEffect, useState } from 'react';
import { PLUS_JAKARTA_STACK } from '../constants/fonts';
import { DEFAULT_PROFILE } from '../constants/theme';
import { DEFAULT_NAMAZ_TIMES } from '../utils/prayer';
import { readJson } from '../utils/focusStorage';

export function useDeskPreferences() {
    const [namazTimes, setNamazTimes] = useState(() => {
        const saved = readJson('focusdesk_namaz_times', null);
        return saved ? { ...DEFAULT_NAMAZ_TIMES, ...saved } : DEFAULT_NAMAZ_TIMES;
    });

    const [profile, setProfile] = useState(() => {
        const saved = readJson('focusdesk_profile', null);
        return saved ? { ...DEFAULT_PROFILE, ...saved } : DEFAULT_PROFILE;
    });

    const [dashViewMode, setDashViewMode] = useState(() => {
        try {
            return localStorage.getItem('focusdesk_dash_view_mode') || 'subject_grouped';
        } catch {
            return 'subject_grouped';
        }
    });

    const [fontFamily, setFontFamily] = useState(() => {
        try {
            const saved = localStorage.getItem('focusdesk_font_family');
            return saved && saved.trim() ? saved : PLUS_JAKARTA_STACK;
        } catch {
            return PLUS_JAKARTA_STACK;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem('focusdesk_namaz_times', JSON.stringify(namazTimes));
        } catch { /* ignore */ }
    }, [namazTimes]);

    useEffect(() => {
        try {
            localStorage.setItem('focusdesk_profile', JSON.stringify(profile));
        } catch { /* ignore */ }
    }, [profile]);

    useEffect(() => {
        try {
            localStorage.setItem('focusdesk_dash_view_mode', dashViewMode);
        } catch { /* ignore */ }
    }, [dashViewMode]);

    useEffect(() => {
        const resolvedFont = fontFamily && fontFamily.trim() ? fontFamily : PLUS_JAKARTA_STACK;
        document.documentElement.style.setProperty('--font-sans', resolvedFont);
        document.body.style.fontFamily = resolvedFont;
        try {
            localStorage.setItem('focusdesk_font_family', resolvedFont);
        } catch { /* ignore */ }
    }, [fontFamily]);

    return {
        namazTimes,
        setNamazTimes,
        profile,
        setProfile,
        dashViewMode,
        setDashViewMode,
        fontFamily,
        setFontFamily
    };
}
