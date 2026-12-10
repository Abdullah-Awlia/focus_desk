// src/ai-command-center/nlpEngine.js

export const SUBJECT_ALIASES = {
    pf: 'Prog Fundamentals',
    'prog fundamentals': 'Prog Fundamentals',
    programming: 'Prog Fundamentals',
    ict: 'App. of Info. & Comm. Tech.',
    'info tech': 'App. of Info. & Comm. Tech.',
    physics: 'Applied Physics',
    'applied physics': 'Applied Physics',
    english: 'Functional English',
    'functional english': 'Functional English',
    pak: 'Pak Studies',
    pakistan: 'Pak Studies',
    'pak studies': 'Pak Studies',
    islamic: 'Islamic Studies',
    islamiat: 'Islamic Studies',
};

export const BADGE_KEYWORDS = {
    assignment: 'assignment',
    hw: 'assignment',
    homework: 'assignment',
    quiz: 'quiz',
    test: 'quiz',
    exam: 'exam',
    midterm: 'exam',
    final: 'exam',
    lab: 'lab',
    practical: 'lab',
    project: 'project',
    presentation: 'presentation',
    slides: 'presentation',
    revise: 'revise',
    revision: 'revise',
    study: 'revise',
};

export const NAV_DESTINATIONS = [
    { tab: 'dashboard', label: 'Dashboard', keywords: ['dashboard', 'home', 'main', 'overview'] },
    { tab: 'timetable', label: 'Timetable', keywords: ['timetable', 'schedule', 'classes', 'lectures'] },
    { tab: 'calendar', label: 'Calendar', keywords: ['calendar', 'month', 'dates', 'planner'] },
    { tab: 'outlines', label: 'Course Outlines', keywords: ['outlines', 'outline', 'syllabus', 'courses'] },
    { tab: 'tasks', label: 'Tasks', keywords: ['tasks', 'todo', 'list', 'all tasks'] },
];

const INTENT_RULES = [
    {
        intent: 'CREATE_TASK',
        leadVerbs: ['create', 'add', 'new', 'schedule', 'remind', 'make'],
        keywords: ['assignment', 'quiz', 'exam', 'lab', 'project', 'task', 'routine', 'daily', 'due'],
    },
    {
        intent: 'UPDATE_TASK',
        leadVerbs: ['edit', 'update', 'rename', 'change', 'move', 'reschedule'],
        keywords: ['to', 'due', 'title', 'deadline'],
    },
    {
        intent: 'COMPLETE_TASK',
        leadVerbs: ['complete', 'finish', 'done', 'check', 'mark'],
        keywords: ['completed', 'finished', 'done'],
    },
    {
        intent: 'DELETE_TASK',
        leadVerbs: ['delete', 'remove', 'drop', 'trash', 'discard'],
        keywords: ['task', 'item'],
    },
    {
        intent: 'FILTER_TASKS',
        leadVerbs: ['filter', 'show', 'view', 'list', 'find'],
        keywords: ['today', 'tomorrow', 'next day', 'next 2 days', 'next 3 days', 'next week', 'all', 'reset', 'clear'],
    },
    {
        intent: 'NAVIGATE',
        leadVerbs: ['go to', 'open', 'switch to', 'switch', 'navigate to', 'navigate'],
        keywords: ['dashboard', 'timetable', 'calendar', 'outlines', 'syllabus', 'tasks'],
    },
    {
        intent: 'SET_THEME',
        leadVerbs: ['theme', 'mode', 'switch'],
        keywords: ['dark', 'light', 'night', 'day'],
    },
];

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

/**
 * Resolves natural-language temporal expressions into structured day offsets & formatted dates.
 */
export function resolveTemporalExpression(text) {
    const lower = text.toLowerCase();
    const base = new Date();
    base.setHours(0, 0, 0, 0);

    const formatResult = (daysOffset, label) => {
        const target = new Date(base);
        target.setDate(base.getDate() + daysOffset);
        return {
            days: daysOffset,
            label,
            isoDate: target.toISOString().split('T')[0],
            formattedDate: target.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
            }),
        };
    };

    if (/\b(all tasks|show all|reset filter|clear filter|everything)\b/.test(lower)) {
        return { days: null, label: 'all tasks', isoDate: null, formattedDate: 'All Dates' };
    }
    if (/\btoday\b/.test(lower)) {
        return formatResult(0, 'today');
    }
    if (/\b(tomorrow|next day|next 1 day|in 1 day)\b/.test(lower)) {
        return formatResult(1, 'next day');
    }
    const inDaysMatch = lower.match(/\b(?:in|next)\s+(\d+)\s+days?\b/);
    if (inDaysMatch) {
        const n = Math.max(0, parseInt(inDaysMatch[1], 10));
        return formatResult(n, n === 1 ? 'next day' : `next ${n} days`);
    }
    if (/\b(next week|this week|7 days)\b/.test(lower)) {
        return formatResult(7, 'next week');
    }

    // Weekday resolution (e.g., "by Friday", "on Monday")
    for (let i = 0; i < WEEKDAYS.length; i++) {
        if (new RegExp(`\\b${WEEKDAYS[i]}\\b`).test(lower)) {
            const currentDay = base.getDay();
            let diff = i - currentDay;
            if (diff <= 0) diff += 7;
            const capDay = WEEKDAYS[i].charAt(0).toUpperCase() + WEEKDAYS[i].slice(1);
            return formatResult(diff, capDay);
        }
    }

    // Explicit date like "Dec 15" or "2026-12-15"
    const explicitMatch = lower.match(/\b(?:due|on|by)?\s*([a-z]{3,9}\s+\d{1,2}(?:,?\s*\d{4})?|\d{4}-\d{2}-\d{2})\b/);
    if (explicitMatch) {
        const parsed = new Date(explicitMatch[1]);
        if (!Number.isNaN(parsed.getTime())) {
            parsed.setHours(0, 0, 0, 0);
            const diffDays = Math.round((parsed.getTime() - base.getTime()) / (1000 * 60 * 60 * 24));
            return {
                days: diffDays,
                label: parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                isoDate: parsed.toISOString().split('T')[0],
                formattedDate: parsed.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                }),
            };
        }
    }

    return null;
}

/**
 * Scores and ranks existing tasks against a user query fragment.
 */
export function matchTasksByQuery(query, tasks = []) {
    const clean = (query || '').trim().toLowerCase();
    if (!clean) return tasks.slice(0, 6);

    const queryTokens = clean.split(/\s+/).filter(Boolean);

    return tasks
        .map((task) => {
            const title = (task.title || '').toLowerCase();
            const subject = (task.subject || '').toLowerCase();
            let score = 0;

            if (title === clean) score += 100;
            else if (title.startsWith(clean)) score += 75;
            else if (title.includes(clean)) score += 50;

            for (const tok of queryTokens) {
                if (title.includes(tok)) score += 15;
                if (subject.includes(tok)) score += 8;
            }

            return { task, score };
        })
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((item) => item.task);
}

/**
 * Core live NLP analyzer: runs on every keystroke and before execution.
 */
export function analyzeCommand(rawInput, context = {}) {
    const { tasks = [], activeTab = 'dashboard', darkMode = false } = context;
    const input = rawInput || '';
    const trimmed = input.trim();
    const lower = trimmed.toLowerCase();

    // 1. Score intents deterministically
    let bestIntent = null;
    let bestScore = 0;
    let matchedVerb = '';

    for (const rule of INTENT_RULES) {
        let score = 0;
        let verbHit = '';

        for (const verb of rule.leadVerbs) {
            if (lower === verb || lower.startsWith(`${verb} `)) {
                score += 65;
                if (verb.length > verbHit.length) verbHit = verb;
            }
        }

        for (const kw of rule.keywords) {
            if (new RegExp(`\\b${kw}\\b`).test(lower)) {
                score += 18;
            }
        }

        if (score > bestScore) {
            bestScore = score;
            bestIntent = rule.intent;
            matchedVerb = verbHit;
        }
    }

    // Disambiguate "switch dark mode" vs "switch to timetable"
    if (bestIntent === 'SET_THEME' || bestIntent === 'NAVIGATE') {
        if (/\b(dark|light)\b/.test(lower)) bestIntent = 'SET_THEME';
        else if (NAV_DESTINATIONS.some((d) => d.keywords.some((k) => new RegExp(`\\b${k}\\b`).test(lower)))) {
            bestIntent = 'NAVIGATE';
        }
    }

    // 2. Extract domain entities
    let subject = null;
    for (const [alias, canonical] of Object.entries(SUBJECT_ALIASES)) {
        if (new RegExp(`\\b${alias}\\b`, 'i').test(lower)) {
            subject = canonical;
            break;
        }
    }

    let badge = null;
    for (const [kw, canonicalBadge] of Object.entries(BADGE_KEYWORDS)) {
        if (new RegExp(`\\b${kw}\\b`, 'i').test(lower)) {
            badge = canonicalBadge;
            break;
        }
    }

    const isRoutine = /\b(daily|routine|habit|every day|everyday)\b/i.test(lower);
    const temporal = resolveTemporalExpression(lower);

    // Extract clean payload string after leading verb
    const stripLeadRegex = matchedVerb
        ? new RegExp(`^${matchedVerb.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*`, 'i')
        : null;
    const remainder = stripLeadRegex ? trimmed.replace(stripLeadRegex, '').trim() : trimmed;

    // 3. Build stage, dynamic placeholder, ghost completion & contextual suggestions
    let stage = 'IDLE';
    let placeholder = 'Type an action (create, edit, complete, delete, filter, go to)...';
    let ghostText = '';
    let suggestions = [];

    if (!trimmed) {
        stage = 'IDLE';
        ghostText = 'create PF assignment due tomorrow';
        suggestions = [
            { id: 's-create', type: 'action', label: 'create ', command: 'create ', meta: 'New task or routine' },
            { id: 's-filter3', type: 'filter', label: 'filter next 3 days', command: 'filter next 3 days', meta: 'Time filter' },
            { id: 's-complete', type: 'action', label: 'complete ', command: 'complete ', meta: 'Mark done' },
            { id: 's-edit', type: 'action', label: 'edit ', command: 'edit ', meta: 'Rename or change due date' },
            { id: 's-delete', type: 'action', label: 'delete ', command: 'delete ', meta: 'Remove task' },
            { id: 's-nav', type: 'navigate', label: 'go to timetable', command: 'go to timetable', meta: 'Navigation' },
            {
                id: 's-theme',
                type: 'theme',
                label: darkMode ? 'theme light' : 'theme dark',
                command: darkMode ? 'theme light' : 'theme dark',
                meta: 'Appearance',
            },
        ];
    } else if (!bestIntent && trimmed.split(/\s+/).length === 1) {
        // Prefix autocomplete for first keyword (e.g. "cre", "fil", "com")
        stage = 'ACTION_PREFIX';
        const allVerbs = ['create', 'edit', 'complete', 'delete', 'filter', 'go to', 'theme'];
        const matchingVerbs = allVerbs.filter((v) => v.startsWith(lower));
        if (matchingVerbs.length > 0) {
            ghostText = matchingVerbs[0];
            placeholder = `Press Tab to autocomplete "${matchingVerbs[0]}"...`;
            suggestions = matchingVerbs.map((v) => ({
                id: `verb-${v}`,
                type: 'action',
                label: v,
                command: `${v} `,
                meta: 'Action keyword',
            }));
        } else {
            const matched = matchTasksByQuery(trimmed, tasks);
            suggestions = [
                ...matched.slice(0, 4).map((t) => ({
                    id: `t-${t.id}`,
                    type: 'task',
                    label: `Complete "${t.title}"`,
                    command: `complete ${t.title}`,
                    meta: t.subject || 'Task',
                })),
                {
                    id: 'quick-create',
                    type: 'create',
                    label: `Create "${trimmed}"`,
                    command: `create ${trimmed} due tomorrow`,
                    meta: 'Quick add',
                },
            ];
        }
    } else if (bestIntent === 'NAVIGATE') {
        stage = 'TARGET_VIEW';
        placeholder = 'Choose view: dashboard, timetable, calendar, course outlines, tasks...';
        const matches = NAV_DESTINATIONS.filter(
            (d) => !remainder || d.keywords.some((k) => k.includes(remainder.toLowerCase()))
        );
        suggestions = matches.map((d) => ({
            id: `nav-${d.tab}`,
            type: 'navigate',
            label: `Go to ${d.label}`,
            command: `go to ${d.label.toLowerCase()}`,
            meta: activeTab === d.tab ? 'Current view' : 'Switch view',
        }));
        if (suggestions[0]) ghostText = suggestions[0].command;
    } else if (bestIntent === 'SET_THEME') {
        stage = 'TARGET_THEME';
        placeholder = 'Choose light or dark theme...';
        suggestions = ['dark', 'light']
            .filter((m) => !remainder || m.startsWith(remainder.toLowerCase()))
            .map((m) => ({
                id: `theme-${m}`,
                type: 'theme',
                label: `Switch to ${m} mode`,
                command: `theme ${m}`,
                meta: 'Theme',
            }));
        if (suggestions[0]) ghostText = suggestions[0].command;
    } else if (bestIntent === 'FILTER_TASKS') {
        stage = 'TARGET_FILTER';
        placeholder = 'Select window: today, next day, next 2 days, next 3 days, next week, all tasks...';
        const windows = ['today', 'next day', 'next 2 days', 'next 3 days', 'next week', 'all tasks'];
        suggestions = windows
            .filter((w) => !remainder || w.includes(remainder.toLowerCase()))
            .map((w) => ({
                id: `flt-${w}`,
                type: 'filter',
                label: `Filter: ${w}`,
                command: `filter ${w}`,
                meta: 'Date filter',
            }));
        if (suggestions[0]) ghostText = suggestions[0].command;
    } else if (['COMPLETE_TASK', 'DELETE_TASK', 'UPDATE_TASK'].includes(bestIntent)) {
        stage = 'TARGET_TASK';
        const taskQuery = remainder.replace(/\s+(?:to|due|on|by)\s+.*$/i, '').trim();
        const matched = matchTasksByQuery(taskQuery, tasks);

        placeholder =
            bestIntent === 'UPDATE_TASK'
                ? 'Select task, then add "to <new title>" or "due <date>"...'
                : `Select a task to ${matchedVerb || 'manage'}...`;

        suggestions = matched.slice(0, 6).map((t) => ({
            id: `task-${t.id}`,
            type: 'task',
            label: t.title,
            command: `${matchedVerb || 'complete'} ${t.title}${bestIntent === 'UPDATE_TASK' ? ' due tomorrow' : ''}`,
            meta: t.completed ? 'Completed' : t.subject || 'Active',
        }));
        if (suggestions[0]) ghostText = suggestions[0].command;
    } else {
        // CREATE_TASK or freeform task entry
        stage = 'TASK_DETAILS';
        placeholder = 'Add title, subject (PF, ICT, Physics), "daily" for routine, or "due tomorrow"...';

        const quickModifiers = [
            !subject ? { label: '+ PF', cmd: `${trimmed} PF`, meta: 'Subject' } : null,
            !badge ? { label: '+ assignment', cmd: `${trimmed} assignment`, meta: 'Type' } : null,
            !isRoutine ? { label: '+ daily', cmd: `${trimmed} daily`, meta: 'Routine' } : null,
            !temporal ? { label: 'due tomorrow', cmd: `${trimmed} due tomorrow`, meta: 'Deadline' } : null,
            !temporal ? { label: 'due next 3 days', cmd: `${trimmed} due next 3 days`, meta: 'Deadline' } : null,
        ].filter(Boolean);

        suggestions = quickModifiers.map((m, idx) => ({
            id: `mod-${idx}`,
            type: 'modifier',
            label: m.label,
            command: m.cmd,
            meta: m.meta,
        }));

        if (!temporal && remainder.length >= 2) {
            ghostText = `${trimmed} due tomorrow`;
        }
    }

    // Clean title extraction for CREATE_TASK
    const cleanTaskTitle = remainder
        .replace(/\b(?:due|on|by)\s+(?:today|tomorrow|next\s+\d+\s+days?|next\s+day|next\s+week|monday|tuesday|wednesday|thursday|friday|saturday|sunday|[a-z]{3,9}\s+\d{1,2}(?:,?\s*\d{4})?|\d{4}-\d{2}-\d{2})\b/gi, '')
        .replace(/\b(?:daily|routine|habit|every day|everyday)\b/gi, '')
        .replace(/\s{2,}/g, ' ')
        .trim();

    // Edit payload extraction ("edit <old> to <new> due <date>")
    let editTargetQuery = remainder;
    let editNewTitle = null;
    if (bestIntent === 'UPDATE_TASK') {
        const withoutDate = remainder
            .replace(/\b(?:due|on|by)\s+(?:today|tomorrow|next\s+\d+\s+days?|next\s+day|next\s+week|[a-z]{3,9}\s+\d{1,2}|\d{4}-\d{2}-\d{2})\b/gi, '')
            .trim();
        const parts = withoutDate.split(/\s+(?:to|rename to)\s+/i);
        editTargetQuery = parts[0]?.trim() || '';
        editNewTitle = parts[1]?.trim() || null;
    }

    // Target view extraction for NAVIGATE
    const matchedNav =
        NAV_DESTINATIONS.find((d) => d.keywords.some((k) => new RegExp(`\\b${k}\\b`).test(lower))) || null;

    return {
        raw: input,
        intent: bestIntent || (trimmed ? 'CREATE_TASK' : 'NONE'),
        confidence: bestIntent ? Math.min(1, bestScore / 85) : trimmed ? 0.65 : 0,
        stage,
        placeholder,
        ghostText,
        suggestions,
        entities: {
            verb: matchedVerb,
            cleanTitle: cleanTaskTitle || remainder,
            subject: isRoutine ? 'Daily Routine' : subject || 'App. of Info. & Comm. Tech.',
            badge: badge || (isRoutine ? 'revise' : 'assignment'),
            category: isRoutine ? 'routine' : 'university',
            temporal,
            navTab: matchedNav?.tab || null,
            navLabel: matchedNav?.label || null,
            darkMode: /\bdark\b/.test(lower) ? true : /\blight\b/.test(lower) ? false : null,
            targetQuery: bestIntent === 'UPDATE_TASK' ? editTargetQuery : remainder,
            newTitle: editNewTitle,
        },
    };
}