import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Clock3, Pin, Plus, StickyNote, Trash2 } from 'lucide-react';
import SearchField from '../../components/shared/SearchField';
import { readArray, writeJson, STORAGE_KEYS } from '../../utils/focusStorage';
import './NotesPage.css';

const NOTE_COLORS = [
    { id: 'sand', label: 'Sand', swatch: '#f5e8bd' },
    { id: 'sage', label: 'Sage', swatch: '#cde4d6' },
    { id: 'sky', label: 'Sky', swatch: '#cfe2f5' },
    { id: 'rose', label: 'Rose', swatch: '#f1d5d9' }
];

const readNotes = () => readArray(STORAGE_KEYS.NOTES)
    .filter((note) =>
        note &&
        (typeof note.id === 'string' || typeof note.id === 'number') &&
        typeof note.title === 'string' &&
        typeof note.content === 'string'
    )
    .map((note) => ({
        id: String(note.id),
        title: note.title,
        content: note.content,
        isPinned: Boolean(note.isPinned),
        color: NOTE_COLORS.some((color) => color.id === note.color) ? note.color : 'sand',
        createdAt: note.createdAt || '',
        updatedAt: note.updatedAt || note.createdAt || ''
    }));

const formatNoteDate = (dateValue) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return 'Recently edited';
    return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
    }).format(date);
};

const makeNoteId = () =>
    `note-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export default function NotesPage({ triggerDeleteConfirmation }) {
    const [notes, setNotes] = useState(readNotes);
    const [selectedNoteId, setSelectedNoteId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const searchInputRef = useRef(null);
    const titleInputRef = useRef(null);
    const pendingTitleFocusId = useRef(null);

    useEffect(() => {
        writeJson(STORAGE_KEYS.NOTES, notes);
    }, [notes]);

    const sortedNotes = useMemo(() => [...notes].sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0);
    }), [notes]);

    const filteredNotes = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return sortedNotes;
        return sortedNotes.filter((note) =>
            `${note.title} ${note.content}`.toLowerCase().includes(query)
        );
    }, [searchQuery, sortedNotes]);

    const selectedNote = filteredNotes.find((note) => note.id === selectedNoteId) || null;

    useEffect(() => {
        if (!filteredNotes.length) {
            if (selectedNoteId && !notes.some((note) => note.id === selectedNoteId)) {
                setSelectedNoteId(null);
            }
            return;
        }
        if (!filteredNotes.some((note) => note.id === selectedNoteId)) {
            setSelectedNoteId(filteredNotes[0].id);
        }
    }, [filteredNotes, notes, selectedNoteId]);

    useEffect(() => {
        if (selectedNote && pendingTitleFocusId.current === selectedNote.id) {
            titleInputRef.current?.focus();
            titleInputRef.current?.select();
            pendingTitleFocusId.current = null;
        }
    }, [selectedNote]);

    const createNote = useCallback(() => {
        const now = new Date().toISOString();
        const note = {
            id: makeNoteId(),
            title: '',
            content: '',
            isPinned: false,
            color: 'sand',
            createdAt: now,
            updatedAt: now
        };
        pendingTitleFocusId.current = note.id;
        setSearchQuery('');
        setNotes((currentNotes) => [note, ...currentNotes]);
        setSelectedNoteId(note.id);
    }, []);

    useEffect(() => {
        const handleShortcuts = (event) => {
            if (event.defaultPrevented || event.repeat || event.isComposing) return;
            const target = event.target instanceof Element ? event.target : null;
            const isTyping = Boolean(
                target?.closest('input, textarea, select, [contenteditable="true"]')
            );

            if (
                !isTyping &&
                !event.ctrlKey &&
                !event.metaKey &&
                !event.altKey &&
                !event.shiftKey &&
                event.key.toLowerCase() === 'n'
            ) {
                event.preventDefault();
                createNote();
                return;
            }

            if (
                !isTyping &&
                !event.ctrlKey &&
                !event.metaKey &&
                !event.shiftKey &&
                event.key === '/'
            ) {
                event.preventDefault();
                searchInputRef.current?.focus();
            }
        };

        window.addEventListener('keydown', handleShortcuts);
        return () => window.removeEventListener('keydown', handleShortcuts);
    }, [createNote]);

    const updateNote = (noteId, changes) => {
        const updatedAt = new Date().toISOString();
        setNotes((currentNotes) => currentNotes.map((note) =>
            note.id === noteId ? { ...note, ...changes, updatedAt } : note
        ));
    };

    const deleteSelectedNote = () => {
        if (!selectedNote) return;
        const noteTitle = selectedNote.title.trim() || 'Untitled note';
        const remainingNotes = notes.filter((note) => note.id !== selectedNote.id);
        const confirmDelete = () => {
            setNotes(remainingNotes);
            setSelectedNoteId(remainingNotes[0]?.id ?? null);
        };

        if (typeof triggerDeleteConfirmation === 'function') {
            triggerDeleteConfirmation(
                'Delete Note',
                `Delete "${noteTitle}"?`,
                confirmDelete
            );
        } else {
            confirmDelete();
        }
    };

    return (
        <div className="notes-page animate-slide-up">
            <header className="notes-page-header">
                <div className="notes-page-title-group">
                    <span className="notes-page-eyebrow">PERSONAL WORKSPACE</span>
                    <h1>Notes</h1>
                    <p>Capture ideas, keep useful details, and find them quickly later.</p>
                </div>
                <div className="notes-page-header-actions">
                    <span className="notes-page-local-badge">
                        <span className="note-live-dot" />
                        Saved on this device
                    </span>
                    <button
                        type="button"
                        className="notes-page-create-btn"
                        onClick={createNote}
                        title="New note (N)"
                        aria-keyshortcuts="N"
                    >
                        <Plus size={15} />
                        <span>New note</span>
                        <kbd>N</kbd>
                    </button>
                </div>
            </header>

            <div className="notes-page-layout">
                <aside className="notes-sidebar">
                    <section className="sticky-notes-panel notes-library-panel">
                        <div className="notes-panel-heading">
                            <span className="notes-heading-icon"><StickyNote size={18} /></span>
                            <div className="notes-heading-copy">
                                <h2>Your notes</h2>
                                <p>{notes.length} saved {notes.length === 1 ? 'note' : 'notes'}</p>
                            </div>
                            <button
                                type="button"
                                className="notes-icon-btn notes-add-btn"
                                onClick={createNote}
                                aria-label="Create a new note"
                                title="Create note"
                            >
                                <Plus size={16} />
                            </button>
                        </div>

                        <SearchField
                            ref={searchInputRef}
                            value={searchQuery}
                            onChange={setSearchQuery}
                            placeholder="Search notes…"
                            ariaLabel="Search notes"
                            searchLabel="Notes search"
                            clearLabel="Clear notes search"
                            shortcutHint="/"
                            ariaKeyshortcuts="/"
                            statusText={searchQuery.trim()
                                ? `${filteredNotes.length}/${notes.length}`
                                : ''}
                            className="notes-page-search"
                        />

                        <div className="notes-workspace">
                            <div className="notes-list" aria-label="Saved notes">
                                {filteredNotes.length === 0 ? (
                                    <p className="notes-list-empty">
                                        {notes.length
                                            ? 'No notes match your search.'
                                            : 'Your notes will appear here.'}
                                    </p>
                                ) : filteredNotes.map((note) => (
                                    <button
                                        key={note.id}
                                        type="button"
                                        className={`note-list-item ${selectedNoteId === note.id ? 'selected' : ''}`}
                                        onClick={() => setSelectedNoteId(note.id)}
                                        aria-current={selectedNoteId === note.id ? 'true' : undefined}
                                    >
                                        <span
                                            className={`note-color-dot notes-color-${note.color}`}
                                            aria-hidden="true"
                                        />
                                        <span className="note-list-copy">
                                            <strong>{note.title.trim() || 'Untitled note'}</strong>
                                            <span>{note.content.trim().replace(/\s+/g, ' ').slice(0, 68) || 'No text yet'}</span>
                                        </span>
                                        {note.isPinned && <Pin size={13} className="note-pin-icon" aria-label="Pinned" />}
                                    </button>
                                ))}
                            </div>
                            <p className="notes-bottom-tip">
                                <span className="notes-tip-mark">i</span>
                                <span>Notes are stored locally and included in your FocusDesk backup.</span>
                            </p>
                        </div>
                    </section>
                </aside>

                <section className="notes-editor-area" aria-label="Note editor">
                    {selectedNote ? (
                        <article className={`sticky-note-editor notes-editor-card notes-paper-${selectedNote.color}`}>
                            <div className="sticky-note-toolbar">
                                <span className="note-edit-label">
                                    <Clock3 size={12} />
                                    Edited {formatNoteDate(selectedNote.updatedAt)}
                                </span>
                                <div className="note-toolbar-actions">
                                    <div className="notes-color-palette" role="group" aria-label="Note color">
                                        {NOTE_COLORS.map((color) => (
                                            <button
                                                key={color.id}
                                                type="button"
                                                className={`note-color-choice ${selectedNote.color === color.id ? 'chosen' : ''}`}
                                                style={{ backgroundColor: color.swatch }}
                                                onClick={() => updateNote(selectedNote.id, { color: color.id })}
                                                aria-label={`Set ${color.label} note color`}
                                                aria-pressed={selectedNote.color === color.id}
                                                title={color.label}
                                            />
                                        ))}
                                    </div>
                                    <button
                                        type="button"
                                        className={`notes-icon-btn ${selectedNote.isPinned ? 'is-pinned' : ''}`}
                                        onClick={() => updateNote(selectedNote.id, { isPinned: !selectedNote.isPinned })}
                                        aria-label={selectedNote.isPinned ? 'Unpin note' : 'Pin note'}
                                        aria-pressed={selectedNote.isPinned}
                                        title={selectedNote.isPinned ? 'Unpin note' : 'Pin note'}
                                    >
                                        <Pin size={14} />
                                    </button>
                                    <button
                                        type="button"
                                        className="notes-icon-btn note-delete-btn"
                                        onClick={deleteSelectedNote}
                                        aria-label="Delete note"
                                        title="Delete note"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>

                            <input
                                ref={titleInputRef}
                                className="sticky-note-title-input notes-page-title-input"
                                value={selectedNote.title}
                                onChange={(event) => updateNote(selectedNote.id, { title: event.target.value })}
                                placeholder="Give this note a title"
                                aria-label="Note title"
                                maxLength={120}
                            />
                            <textarea
                                className="sticky-note-content-input notes-page-content-input"
                                value={selectedNote.content}
                                onChange={(event) => updateNote(selectedNote.id, { content: event.target.value })}
                                placeholder="Start writing…"
                                aria-label={`Contents of ${selectedNote.title.trim() || 'untitled note'}`}
                                spellCheck
                            />
                            <footer className="sticky-note-footer">
                                <span>Autosaved on this device</span>
                                <span>{selectedNote.content.length} characters</span>
                            </footer>
                        </article>
                    ) : (
                        <div className="notes-editor-empty">
                            <StickyNote size={24} />
                            <strong>{notes.length ? 'No matching notes' : 'Your notebook is ready'}</strong>
                            <span>
                                {notes.length
                                    ? 'Try another search or start a fresh note.'
                                    : 'Create a note to keep an idea close at hand.'}
                            </span>
                            <button type="button" onClick={createNote}>
                                <Plus size={14} />
                                <span>New note</span>
                            </button>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
