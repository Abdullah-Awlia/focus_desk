import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, User, Hash, CheckCircle2, Circle, Layers } from 'lucide-react';
import { coursesData } from '../../data/academicData';
import SearchField from '../../components/shared/SearchField';
import './CourseOutlineView.css';

export default function CourseOutlineView({ selectedCourseLabel }) {
    const [selectedSemester, setSelectedSemester] = useState(() => {
        if (!selectedCourseLabel) return 1;
        const matched = coursesData.find((c) => c.sidebarLabel === selectedCourseLabel);
        return matched ? matched.semester : 1;
    });
    const [searchQuery, setSearchQuery] = useState('');
    const searchInputRef = useRef(null);
    const [completedWeeks, setCompletedWeeks] = useState(() => {
        try {
            const saved = localStorage.getItem('focusdesk_completed_weeks');
            return saved ? JSON.parse(saved) : {};
        } catch {
            return {};
        }
    });

    useEffect(() => {
        if (!selectedCourseLabel) return;
        const matched = coursesData.find((c) => c.sidebarLabel === selectedCourseLabel);
        if (matched && matched.semester !== selectedSemester) {
            setSelectedSemester(matched.semester);
        }
    }, [selectedCourseLabel, selectedSemester]);

    const semesterCourses = coursesData.filter((c) => c.semester === selectedSemester);
    const activeCourse =
        semesterCourses.find((c) => c.sidebarLabel === selectedCourseLabel) ||
        semesterCourses[0];

    useEffect(() => {
        try {
            localStorage.setItem('focusdesk_completed_weeks', JSON.stringify(completedWeeks));
        } catch {
            // ignore
        }
    }, [completedWeeks]);

    useEffect(() => {
        const handleTypeToSearch = (e) => {
            if (e.defaultPrevented) return;
            const activeTag = document.activeElement?.tagName;
            const isTypingField =
                activeTag === 'INPUT' ||
                activeTag === 'TEXTAREA' ||
                activeTag === 'SELECT' ||
                document.activeElement?.isContentEditable;
            const overlayOpen = Boolean(
                document.querySelector('.cli-overlay-backdrop') ||
                document.querySelector('.delete-modal-backdrop') ||
                document.querySelector('.done-basket-drawer.is-open') ||
                document.querySelector('.alerts-namaz-panel')
            );

            if (
                !isTypingField &&
                !overlayOpen &&
                e.key.length === 1 &&
                !/^\s$/.test(e.key) &&
                !e.ctrlKey &&
                !e.metaKey &&
                !e.altKey
            ) {
                searchInputRef.current?.focus();
            }
        };

        window.addEventListener('keydown', handleTypeToSearch);
        return () => window.removeEventListener('keydown', handleTypeToSearch);
    }, []);
    const toggleWeekStatus = (courseCode, weekNum) => {
        const key = `${courseCode}-w${weekNum}`;
        setCompletedWeeks((prev) => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    const availableSemesters = [1, 2, 3, 4];

    if (!activeCourse) {
        return (
            <div className="academic-view-container animate-slide-up">
                <div className="card academic-table-card">
                    <div className="academic-header">
                        <div className="academic-title-row">
                            <Layers size={18} />
                            <h2>Semester {selectedSemester} Outlines</h2>
                        </div>
                        <div className="semester-switcher">
                            {availableSemesters.map((sem) => (
                                <button
                                    key={sem}
                                    type="button"
                                    className={`semester-pill ${selectedSemester === sem ? 'active' : ''}`}
                                    onClick={() => setSelectedSemester(sem)}
                                >
                                    Sem {sem}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="empty-tasks-container" style={{ margin: 'auto 0' }}>
                        <p className="empty-tasks-text">
                            No outlines for Semester {selectedSemester} yet.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    const normalizedQuery = searchQuery.trim().toLowerCase();
    const filteredTopics = activeCourse.outlineTopics.filter((item) => {
        const weekNumber = String(item.week);
        const weekSearchText = `week ${weekNumber} week ${weekNumber.padStart(2, '0')}`;
        return (
            item.topic.toLowerCase().includes(normalizedQuery) ||
            weekNumber.includes(normalizedQuery) ||
            weekSearchText.includes(normalizedQuery)
        );
    });

    const coveredCount = activeCourse.outlineTopics.filter(
        (item) => completedWeeks[`${activeCourse.code}-w${item.week}`]
    ).length;

    return (
        <div key={activeCourse.code} className="academic-view-container animate-slide-up">
            <div className="card academic-table-card">
                <div className="academic-header">
                    <div className="academic-title-group">
                        <div className="academic-title-row">
                            <BookOpen size={18} />
                            <h2>{activeCourse.title}</h2>
                        </div>
                        <div className="academic-meta-badges">
                            <span className="meta-chip">
                                <Hash size={12} /> {activeCourse.code}
                            </span>
                            <span className="meta-chip">
                                <User size={12} /> {activeCourse.instructor}
                            </span>
                            <span className="meta-chip progress-chip">
                                {coveredCount} / {activeCourse.outlineTopics.length} Weeks Done
                            </span>
                        </div>
                    </div>

                    <div className="semester-switcher" title="Switch Semester">
                        {availableSemesters.map((sem) => (
                            <button
                                key={sem}
                                type="button"
                                className={`semester-pill ${selectedSemester === sem ? 'active' : ''}`}
                                onClick={() => setSelectedSemester(sem)}
                            >
                                Sem {sem}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="academic-toolbar-row">
                    <SearchField
                        ref={searchInputRef}
                        value={searchQuery}
                        onChange={setSearchQuery}
                        placeholder="Search topics or weeks…"
                        ariaLabel="Search course topics and weeks"
                        searchLabel="Course outline search"
                        clearLabel="Clear course search"
                        statusText={normalizedQuery
                            ? `${filteredTopics.length}/${activeCourse.outlineTopics.length}`
                            : ''}
                        className="course-search-field"
                    />
                    <span className="academic-helper-hint">
                        {normalizedQuery ? 'Esc clears search.' : 'Click a row to toggle week status.'}
                    </span>
                </div>

                <div className="academic-table-scroll">
                    <table className="academic-table">
                        <thead>
                            <tr>
                                <th style={{ width: '100px' }}>Week</th>
                                <th>Outline &amp; Topics</th>
                                <th style={{ width: '130px', textAlign: 'center' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTopics.length === 0 ? (
                                <tr>
                                    <td colSpan="3" className="academic-empty-cell">
                                        No matching topics.
                                    </td>
                                </tr>
                            ) : (
                                filteredTopics.map((item) => {
                                    const isDone = Boolean(completedWeeks[`${activeCourse.code}-w${item.week}`]);
                                    const isExamWeek =
                                        item.topic.toLowerCase().includes('mid term') ||
                                        item.topic.toLowerCase().includes('final assessment');

                                    return (
                                        <tr
                                            key={item.week}
                                            className={`${isDone ? 'row-covered' : ''} ${isExamWeek ? 'row-exam-highlight' : ''}`}
                                            onClick={() => toggleWeekStatus(activeCourse.code, item.week)}
                                        >
                                            <td>
                                                <span className="week-badge">Week {String(item.week).padStart(2, '0')}</span>
                                            </td>
                                            <td className="topic-cell">{item.topic}</td>
                                            <td style={{ textAlign: 'center' }}>
                                                <button
                                                    type="button"
                                                    className={`status-toggle-btn ${isDone ? 'covered' : ''}`}
                                                >
                                                    {isDone ? (
                                                        <>
                                                            <CheckCircle2 size={14} /> Done
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Circle size={14} /> Pending
                                                        </>
                                                    )}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}