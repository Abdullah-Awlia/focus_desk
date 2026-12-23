export const SUBJECT_COLOR_PALETTE = [
    '#2563eb',
    '#0d9488',
    '#7c3aed',
    '#d97706',
    '#059669',
    '#db2777',
    '#4f46e5',
    '#ea580c',
    '#0284c7',
    '#65a30d'
];

export const DEFAULT_SUBJECTS = [
    'App. of Info. & Comm. Tech.',
    'Prog Fundamentals',
    'Applied Physics',
    'Functional English',
    'Pak Studies',
    'Islamic Studies'
];

const hashPaletteIndex = (value) => {
    let hash = 0;
    const text = String(value || '');
    for (let i = 0; i < text.length; i += 1) {
        hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
    }
    return hash % SUBJECT_COLOR_PALETTE.length;
};

export const getSubjectColor = (subject, subjectsList = DEFAULT_SUBJECTS) => {
    const clean = String(subject || '').trim();
    if (!clean) return SUBJECT_COLOR_PALETTE[0];
    const idx = subjectsList.indexOf(clean);
    if (idx !== -1) {
        return SUBJECT_COLOR_PALETTE[idx % SUBJECT_COLOR_PALETTE.length];
    }
    return SUBJECT_COLOR_PALETTE[hashPaletteIndex(clean)];
};

export const hashSubjectAccent = (subject) => SUBJECT_COLOR_PALETTE[hashPaletteIndex(subject)];

export const shortSubjectLabel = (sub) => {
    if (sub === 'App. of Info. & Comm. Tech.') return 'ICT';
    if (sub === 'Prog Fundamentals') return 'PF';
    return sub;
};

export const shortDockSubject = (sub) => {
    if (!sub) return 'General';
    return shortSubjectLabel(sub);
};
