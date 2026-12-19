import React, { useState } from 'react';
import {
    User,
    Palette,
    BookOpen,
    Keyboard,
    RotateCcw,
    Check
} from 'lucide-react';
import './SettingsPage.css';

export const DEFAULT_PROFILE = {
    name: '',
    birthday: '',
    university: '',
    semester: '1st Semester',
    section: 'BSCS 1st Blue',
    city: 'Multan'
};

export const DEFAULT_LIGHT_TOKENS = {
    bgMain: '#f5f5f4',
    bgCard: '#ffffff',
    textHeading: '#18181b',
    textMuted: '#52525b',
    accentPrimary: '#18181b',
    bgHover: '#e4e4e7',
    bgActive: '#e4e4e7',
    iconColor: '#27272a'
};

export const DEFAULT_DARK_TOKENS = {
    bgMain: '#121215',
    bgCard: '#1b1b20',
    textHeading: '#e4e4e7',
    textMuted: '#a1a1aa',
    accentPrimary: '#d4d4d8',
    bgHover: '#2c2c34',
    bgActive: '#2c2c34',
    iconColor: '#d4d4d8'
};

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
        title: 'Weekly Pulse First',
        desc: 'Every morning, check what you completed this week vs. what is due Monday-Friday next week.'
    },
    {
        title: 'One-Outcome Tasks',
        desc: 'Keep one card per assignment or exam prep goal with internal steps (research, draft, revise, submit).'
    },
    {
        title: 'Two Separate Worlds',
        desc: 'University & study tasks stay separate from Daily Life tasks so routines and errands never clutter coursework.'
    },
    {
        title: 'Timetable & Outlines',
        desc: 'Use Timetable to spot free lecture slots and the Course Outlines dropdown in the navbar to view any subject syllabus.'
    },
    {
        title: 'Proactive Alerts',
        desc: 'The Alerts bell warns you 5-10 minutes before Namaz, highlights approaching deadlines, and nudges reading/life tasks.'
    }
];

const SHORTCUT_ITEMS = [
    { keys: 'Alt + 1', label: 'Dashboard' },
    { keys: 'Alt + 2', label: 'Timetable' },
    { keys: 'Alt + 3', label: 'Calendar' },
    { keys: 'Alt + 4', label: 'Course Outlines' },
    { keys: 'Alt + 0', label: 'Landing / About Page' },
    { keys: 'Alt + B', label: 'Toggle Done Basket' },
    { keys: 'Alt + T', label: 'Toggle Dark / Light Mode' },
    { keys: 'Esc', label: 'Close open dropdowns / modals' }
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
    activeColors,
    onChangeColor,
    onApplyPreset,
    onResetColors
}) {
    const [savedNotice, setSavedNotice] = useState(false);

    const handleProfileChange = (field, value) => {
        setProfile((prev) => ({ ...prev, [field]: value }));
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 1200);
    };

    const displayName = profile.name?.trim() || 'Student';
    const fallbackTokens = darkMode ? DEFAULT_DARK_TOKENS : DEFAULT_LIGHT_TOKENS;

    return (
        <div className="settings-page animate-fade">
            <header className="settings-header">
                <div>
                    <h1>Settings &amp; Personalization</h1>
                    <p>
                        Welcome back, <strong>{displayName}</strong>
                        {profile.section ? ` · ${profile.section}` : ''}
                        {profile.university ? ` · ${profile.university}` : ''}
                        {profile.city ? ` · Namaz: ${profile.city}` : ''}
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
                        <User size={16} />
                        <h2>Profile &amp; Academic Details</h2>
                    </div>
                    <p className="settings-card-desc">
                        Updates greetings, academic context, and Namaz city across the whole app.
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
                            <span>City (for Namaz Timings)</span>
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
                            {COLOR_PRESETS.map((preset) => (
                                <button
                                    key={preset.name}
                                    type="button"
                                    className="settings-preset-btn"
                                    onClick={() => onApplyPreset(preset.tokens)}
                                >
                                    <span
                                        className="settings-preset-swatch"
                                        style={{ background: preset.tokens.accentPrimary }}
                                    />
                                    <span>{preset.name}</span>
                                </button>
                            ))}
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