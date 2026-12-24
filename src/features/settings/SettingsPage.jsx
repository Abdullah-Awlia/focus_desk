import React, { useRef, useState } from 'react';
import {
    User,
    Palette,
    BookOpen,
    Keyboard,
    RotateCcw,
    Check,
    Download,
    Upload,
    Type,
    ListFilter
} from 'lucide-react';
import {
    DEFAULT_PROFILE,
    DEFAULT_LIGHT_TOKENS,
    DEFAULT_DARK_TOKENS
} from '../../constants/theme';
import { createBackup, parseBackup, restoreBackup } from '../../utils/backup';
import { FONT_OPTIONS } from '../../constants/fonts';
import PickerMenu from '../../components/shared/PickerMenu';
import TaskMenusManager from './TaskMenusManager';
import useTaskMenus from '../../hooks/useTaskMenus';
import './SettingsPage.css';

export { DEFAULT_PROFILE, DEFAULT_LIGHT_TOKENS, DEFAULT_DARK_TOKENS };

const COLOR_PRESETS = [
    {
        name: 'Charcoal Slate',
        tokens: {
            bgMain: '#f5f5f4',
            bgCard: '#ffffff',
            textHeading: '#18181b',
            textMuted: '#52525b',
            accentPrimary: '#18181b',
            bgHover: '#e4e4e7',
            bgActive: '#e4e4e7',
            iconColor: '#27272a'
        }
    },
    {
        name: 'Graphite Mist',
        tokens: {
            bgMain: '#f4f4f5',
            bgCard: '#fafafa',
            textHeading: '#09090b',
            textMuted: '#52525b',
            accentPrimary: '#27272a',
            bgHover: '#e4e4e7',
            bgActive: '#e4e4e7',
            iconColor: '#18181b'
        }
    },
    {
        name: 'Stone Ash',
        tokens: {
            bgMain: '#f7f7f6',
            bgCard: '#ffffff',
            textHeading: '#1c1917',
            textMuted: '#57534e',
            accentPrimary: '#292524',
            bgHover: '#e7e5e4',
            bgActive: '#e7e5e4',
            iconColor: '#44403c'
        }
    }
];

const APP_GUIDE_STEPS = [
    {
        title: 'Start on the Dashboard',
        desc: 'Quick-add university work, switch between By Subject, Cards, and Horizon beside University Tasks, and use the weekly dock to focus a day or week.'
    },
    {
        title: 'Edit without losing your place',
        desc: 'Focus a university or daily task and press E to edit in place. Enter saves; Escape cancels.'
    },
    {
        title: 'Type to add from the current page',
        desc: 'On Dashboard, start typing over the workspace to focus the University Tasks input. Calendar directs typing to the selected day’s task input.'
    },
    {
        title: 'Keep coursework and routines separate',
        desc: 'University tasks are managed in the main board. The dashboard side panel holds both your sticky note and Daily Tasks; use Hide Notes & Daily Tasks or Alt+D to tuck them away together.'
    },
    {
        title: 'Use the Calendar, Timetable, and Outlines',
        desc: 'Calendar maps deadlines; Timetable and Course Outlines contain sample semester data. Adapt task menus to your needs.'
    },
    {
        title: 'Alerts and local data',
        desc: 'Alerts highlights due work and uses prayer times you enter manually. Tasks stay in this browser; export a backup before changing devices.'
    }
];

const SHORTCUT_ITEMS = [
    { keys: 'Alt + 1', label: 'Dashboard' },
    { keys: 'Alt + 2', label: 'Timetable' },
    { keys: 'Alt + 3', label: 'Calendar' },
    { keys: 'Alt + 4', label: 'Course Outlines' },
    { keys: 'Alt + 0', label: 'Landing / About Page' },
    { keys: 'Alt + C', label: 'Focus university quick-add' },
    { keys: 'Alt + R', label: 'Focus daily-task quick-add' },
    { keys: 'N', label: 'Dashboard quick-add / create a note (Notes)' },
    { keys: '/', label: 'Focus search (Dashboard / Notes)' },
    { keys: 'E', label: 'Edit the focused task' },
    { keys: 'Enter', label: 'Save the open task editor' },
    { keys: 'Shift + Enter', label: 'Add a line in university task details' },
    { keys: 'Alt + D', label: 'Hide / show Dashboard Notes and Daily Tasks' },
    { keys: 'Alt + B', label: 'Toggle Done Basket' },
    { keys: 'Alt + T', label: 'Toggle Dark / Light Mode' },
    { keys: 'Esc', label: 'Cancel task editing / close menus' }
];

const COLOR_FIELDS = [
    { key: 'bgMain', label: 'App Background' },
    { key: 'bgCard', label: 'Cards & Panels' },
    { key: 'textHeading', label: 'Primary Text' },
    { key: 'textMuted', label: 'Secondary / Muted Text' },
    { key: 'accentPrimary', label: 'Buttons & Accent' },
    { key: 'bgHover', label: 'Hover Surface' },
    { key: 'bgActive', label: 'Active Highlight' },
    { key: 'iconColor', label: 'Icons Color' }
];

export default function SettingsPage({
    profile,
    setProfile,
    darkMode,
    onToggleTheme,
    fontFamily,
    setFontFamily,
    activeColors,
    onChangeColor,
    onApplyPreset,
    onResetColors,
    onOpenGuide
}) {
    const [savedNotice, setSavedNotice] = useState(false);
    const [backupNotice, setBackupNotice] = useState('');
    const [backupError, setBackupError] = useState('');
    const backupInputRef = useRef(null);
    const {
        subjects,
        setSubjects,
        natures,
        setNatures,
        priorities,
        setPriorities,
        routineCategories,
        setRoutineCategories
    } = useTaskMenus();

    const handleProfileChange = (field, value) => {
        setProfile((prev) => ({ ...prev, [field]: value }));
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 1200);
    };

    const displayName = profile.name?.trim() || 'Student';
    const fallbackTokens = darkMode ? DEFAULT_DARK_TOKENS : DEFAULT_LIGHT_TOKENS;
    const activePreset = COLOR_PRESETS.find((preset) =>
        Object.entries(preset.tokens).every(([key, value]) => activeColors[key] === value)
    )?.name || 'custom';

    const handleExportBackup = () => {
        setBackupError('');
        try {
            const contents = JSON.stringify(createBackup(), null, 2);
            const objectUrl = URL.createObjectURL(new Blob([contents], { type: 'application/json' }));
            const link = document.createElement('a');
            link.href = objectUrl;
            link.download = `focusdesk-backup-${new Date().toISOString().slice(0, 10)}.json`;
            link.click();
            URL.revokeObjectURL(objectUrl);
            setBackupNotice('Backup downloaded to this device.');
        } catch (error) {
            setBackupError(error instanceof Error ? error.message : 'Could not create a backup.');
        }
    };

    const handleImportBackup = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setBackupError('');
        setBackupNotice('');
        try {
            const backup = parseBackup(await file.text());
            const exportedAt = backup.exportedAt
                ? new Date(backup.exportedAt).toLocaleString()
                : 'an unknown date';
            const confirmed = window.confirm(
                `Restore the FocusDesk backup from ${exportedAt}? This replaces FocusDesk data stored in this browser.`
            );
            if (!confirmed) return;

            restoreBackup(window.localStorage, backup);
            window.location.reload();
        } catch (error) {
            setBackupError(error instanceof Error ? error.message : 'Could not restore this backup.');
        } finally {
            event.target.value = '';
        }
    };

    return (
        <div className="settings-page animate-fade">
            <header className="settings-header">
                <div>
                    <h1>Settings &amp; Personalization</h1>
                    <p>
                        Welcome back, <strong>{displayName}</strong>
                        {profile.section ? ` · ${profile.section}` : ''}
                        {profile.university ? ` · ${profile.university}` : ''}
                        {profile.city ? ` · City: ${profile.city}` : ''}
                    </p>
                </div>

                {savedNotice && (
                    <span className="settings-saved-pill">
                        <Check size={13} /> Saved
                    </span>
                )}
            </header>

            <div className="settings-grid">
                <section className="settings-card settings-card-wide">
                    <div className="settings-card-head">
                        <ListFilter size={16} />
                        <h2>Task Menus Manager</h2>
                    </div>
                    <p className="settings-card-desc">
                        Choose the subjects, task types, priorities, and daily-task categories available when creating and filtering tasks.
                    </p>
                    <TaskMenusManager
                        uniSubjects={subjects}
                        setUniSubjects={setSubjects}
                        uniNatures={natures}
                        setUniNatures={setNatures}
                        uniPriorities={priorities}
                        setUniPriorities={setPriorities}
                        routineCategories={routineCategories}
                        setRoutineCategories={setRoutineCategories}
                    />
                </section>

                <section className="settings-card settings-card-wide">
                    <div className="settings-card-head">
                        <User size={16} />
                        <h2>Profile &amp; Academic Details</h2>
                    </div>
                    <p className="settings-card-desc">
                        Updates your greeting and academic details. Prayer times are edited manually in Alerts &amp; Namaz.
                    </p>

                    <div className="settings-form-grid">
                        <label className="settings-field">
                            <span>Full Name</span>
                            <input
                                type="text"
                                value={profile.name || ''}
                                placeholder="Your name"
                                onChange={(e) => handleProfileChange('name', e.target.value)}
                            />
                        </label>

                        <label className="settings-field">
                            <span>Birthday</span>
                            <input
                                type="date"
                                value={profile.birthday || ''}
                                onChange={(e) => handleProfileChange('birthday', e.target.value)}
                            />
                        </label>

                        <label className="settings-field">
                            <span>University</span>
                            <input
                                type="text"
                                value={profile.university || ''}
                                placeholder="e.g., NUML"
                                onChange={(e) => handleProfileChange('university', e.target.value)}
                            />
                        </label>

                        <label className="settings-field">
                            <span>Semester</span>
                            <input
                                type="text"
                                value={profile.semester || ''}
                                placeholder="e.g., 1st Semester"
                                onChange={(e) => handleProfileChange('semester', e.target.value)}
                            />
                        </label>

                        <label className="settings-field">
                            <span>Section</span>
                            <input
                                type="text"
                                value={profile.section || ''}
                                placeholder="e.g., BSCS 1st Blue"
                                onChange={(e) => handleProfileChange('section', e.target.value)}
                            />
                        </label>

                        <label className="settings-field">
                            <span>City (optional profile detail)</span>
                            <input
                                type="text"
                                value={profile.city || ''}
                                placeholder="e.g., Multan"
                                onChange={(e) => handleProfileChange('city', e.target.value)}
                            />
                        </label>
                    </div>
                </section>

                <section className="settings-card settings-card-wide">
                    <div className="settings-card-head">
                        <Download size={16} />
                        <h2>Backup &amp; Restore</h2>
                    </div>
                    <p className="settings-card-desc">
                        FocusDesk stores tasks and preferences in this browser and works offline after the app shell has loaded once.
                        Keep a JSON copy of your data before changing devices.
                    </p>
                    <div className="settings-backup-actions">
                        <button type="button" className="settings-secondary-btn" onClick={handleExportBackup}>
                            <Download size={13} />
                            <span>Download backup</span>
                        </button>
                        <button
                            type="button"
                            className="settings-secondary-btn"
                            onClick={() => backupInputRef.current?.click()}
                        >
                            <Upload size={13} />
                            <span>Restore backup</span>
                        </button>
                        <input
                            ref={backupInputRef}
                            className="settings-backup-input"
                            type="file"
                            accept="application/json,.json"
                            aria-label="Select a FocusDesk backup file"
                            onChange={handleImportBackup}
                        />
                    </div>
                    {backupNotice && <p className="settings-backup-message" role="status">{backupNotice}</p>}
                    {backupError && <p className="settings-backup-error" role="alert">{backupError}</p>}
                </section>

                <section className="settings-card settings-card-wide">
                    <div className="settings-card-head">
                        <Type size={16} />
                        <h2>Appearance</h2>
                    </div>
                    <p className="settings-card-desc">
                        Choose a comfortable typeface and switch the app theme without leaving your current page.
                    </p>
                    <div className="settings-appearance-controls">
                        <PickerMenu
                            label="Typeface"
                            value={fontFamily}
                            options={FONT_OPTIONS}
                            onChange={setFontFamily}
                        />
                        <PickerMenu
                            label="Theme"
                            value={darkMode ? 'dark' : 'light'}
                            options={[
                                { value: 'light', label: 'Light' },
                                { value: 'dark', label: 'Dark' }
                            ]}
                            onChange={(mode) => onToggleTheme(mode === 'dark')}
                        />
                    </div>
                </section>

                <section className="settings-card settings-card-wide">
                    <div className="settings-card-head settings-head-between">
                        <div className="settings-head-left">
                            <Palette size={16} />
                            <h2>Color Personalization ({darkMode ? 'Dark Palette' : 'Light Palette'})</h2>
                        </div>
                        <button type="button" className="settings-secondary-btn" onClick={onResetColors}>
                            <RotateCcw size={13} />
                            <span>Reset {darkMode ? 'Dark' : 'Light'} Colors</span>
                        </button>
                    </div>

                    {!darkMode && (
                        <div className="settings-preset-row">
                            <PickerMenu
                                label="Light palette"
                                value={activePreset}
                                options={COLOR_PRESETS.map((preset) => ({
                                    value: preset.name,
                                    label: preset.name
                                }))}
                                onChange={(presetName) => {
                                    const preset = COLOR_PRESETS.find((item) => item.name === presetName);
                                    if (preset) onApplyPreset(preset.tokens);
                                }}
                            />
                        </div>
                    )}

                    <div className="settings-color-grid">
                        {COLOR_FIELDS.map((item) => {
                            const currentHex = activeColors[item.key] || fallbackTokens[item.key];
                            return (
                                <label key={item.key} className="settings-color-item">
                                    <span>{item.label}</span>
                                    <div className="settings-color-input-wrap">
                                        <input
                                            type="color"
                                            value={currentHex}
                                            onChange={(e) => onChangeColor(item.key, e.target.value)}
                                        />
                                        <code>{currentHex}</code>
                                    </div>
                                </label>
                            );
                        })}
                    </div>
                </section>

                <section className="settings-card">
                    <div className="settings-card-head">
                        <Keyboard size={16} />
                        <h2>Keyboard Shortcuts</h2>
                    </div>
                    <div className="settings-shortcuts-list">
                        {SHORTCUT_ITEMS.map((item) => (
                            <div key={item.keys} className="settings-shortcut-row">
                                <span>{item.label}</span>
                                <kbd>{item.keys}</kbd>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="settings-card">
                    <div className="settings-card-head">
                        <BookOpen size={16} />
                        <h2>App Interactive Guide</h2>
                    </div>
                    <p className="settings-card-desc">
                        Learn the main workflows or open the full guide to browse it and download an offline copy.
                    </p>
                    {onOpenGuide && (
                        <button
                            type="button"
                            className="settings-guide-open-btn"
                            onClick={onOpenGuide}
                        >
                            <BookOpen size={13} />
                            <span>Open User Guide</span>
                        </button>
                    )}
                    <div className="settings-guide-list">
                        {APP_GUIDE_STEPS.map((step, index) => (
                            <div key={step.title} className="settings-guide-item">
                                <span className="settings-guide-num">{index + 1}</span>
                                <div>
                                    <strong>{step.title}</strong>
                                    <p>{step.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}