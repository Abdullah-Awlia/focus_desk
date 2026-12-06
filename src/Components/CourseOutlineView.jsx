import React, { useState, useEffect } from 'react';
import { BookOpen, User, Hash, CheckCircle2, Circle, Layers, Search } from 'lucide-react';
import { coursesData } from '../data/academicData';
import './CourseOutlineView.css';

export default function CourseOutlineView({ selectedCourseLabel }) {
    const [selectedSemester, setSelectedSemester] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [completedWeeks, setCompletedWeeks] = useState(() => {
        try {
            const saved = localStorage.getItem('focusdesk_completed_weeks');
            return saved ? JSON.parse(saved) : {};
        } catch {
            return {};
        }
    });

    const semesterCourses = coursesData.filter(c => c.semester === selectedSemester);
    const activeCourse =
        semesterCourses.find(c => c.sidebarLabel === selectedCourseLabel) ||
        semesterCourses[0];

    useEffect(() => {
        localStorage.setItem('focusdesk_completed_weeks', JSON.stringify(completedWeeks));
    }, [completedWeeks]);

    const toggleWeekStatus = (courseCode, weekNum) => {
        const key = `${courseCode}-w${weekNum}`;
        setCompletedWeeks(prev => ({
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
                            {availableSemesters.map(sem => (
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
                            Course outlines for Semester {selectedSemester} have not been added yet.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    const filteredTopics = activeCourse.outlineTopics.filter(item =>
        item.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(item.week).includes(searchQuery)
    );

    const coveredCount = activeCourse.outlineTopics.filter(
        item => completedWeeks[`${activeCourse.code}-w${item.week}`]
    ).length;

    return (
        <div key={activeCourse.code} className="academic-view-container animate-slide-up">
            <div className="card academic-table-card">
                {/* Header */}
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
                                {coveredCount} / {activeCourse.outlineTopics.length} Weeks Completed
                            </span>
                        </div>
                    </div>

                    <div className="semester-switcher" title="Switch Semester">
                        {availableSemesters.map(sem => (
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

                {/* Toolbar Row (Search filter) */}
                <div className="academic-toolbar-row">
                    <div className="fab-date-picker-wrap" style={{ width: '280px' }}>
                        <Search size={14} className="date-icon" />
                        <input
                            type="text"
                            placeholder="Search topics or week..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="fab-date-input"
                        />
                    </div>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Click any row to mark week as covered.
                    </span>
                </div>

                {/* Scrollable Table */}
                <div className="academic-table-scroll">
                    <table className="academic-table">
                        <thead>
                            <tr>
                                <th style={{ width: '100px' }}>Week</th>
                                <th>Course Outline &amp; Core Topics</th>
                                <th style={{ width: '130px', textAlign: 'center' }}>Progress</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTopics.length === 0 ? (
                                <tr>
                                    <td colSpan="3" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                                        No matching outline topics found.
                                    </td>
                                </tr>
                            ) : (
                                filteredTopics.map((item) => {
                                    const isDone = Boolean(completedWeeks[`${activeCourse.code}-w${item.week}`]);
                                    const isExamWeek = item.topic.toLowerCase().includes('mid term') || item.topic.toLowerCase().includes('final assessment');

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