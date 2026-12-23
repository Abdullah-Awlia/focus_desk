import React, { useState } from 'react';
import { CalendarDays, Clock, MapPin, User } from 'lucide-react';
import TimetableRowCard from './components/TimetableRowCard';
import './Timetable.css';

const officialTimetableData = [
    // --- MONDAY ---
    {
        day: 'Monday',
        slot: '1',
        time: '8:30 AM – 9:45 AM',
        blue: { course: 'Pak Studies', room: 'Room 27', instructor: 'Mr Shoaib' },
        green: { course: 'Applied Physics (Theory)', room: 'Room 29', instructor: 'Mr Nadeem' }
    },
    {
        day: 'Monday',
        slot: '2',
        time: '9:50 AM – 11:05 AM',
        blue: { course: 'Prog Fundamentals (Lab)', room: 'Room 01 (Lab 01)', instructor: 'Ms Sadia Zahra' },
        green: { course: 'Functional English', room: 'Room 29', instructor: 'Ms Hafsa' }
    },
    {
        day: 'Monday',
        slot: '3',
        time: '11:10 AM – 12:25 PM',
        blue: { course: 'AICT (Theory)', room: 'Room 27', instructor: 'Dr Nelofar Aslam' },
        green: { course: 'AICT (Lab)', room: 'Room 01 (Lab 01)', instructor: 'Mr Rehan' }
    },
    {
        day: 'Monday',
        slot: '4',
        time: '12:30 PM – 1:45 PM (Prayer 1:45–2:00 PM)',
        isBreak: true,
        blue: { course: 'Prayer Break', room: '-', instructor: 'Break' },
        green: { course: 'Prayer Break', room: '-', instructor: 'Break' }
    },
    {
        day: 'Monday',
        slot: '5',
        time: '2:00 PM – 3:15 PM',
        blue: { course: 'Pre Math 1', room: 'Room 34', instructor: 'Ms Ruqiya Ghafoor' },
        green: { course: 'Pre Math 1', room: 'Room 34', instructor: 'Ms Ruqiya Ghafoor' }
    },
    {
        day: 'Monday',
        slot: '6',
        time: '3:15 PM – 4:30 PM',
        blue: { course: 'Pre Math 1', room: 'Room 34', instructor: 'Ms Ruqiya Ghafoor' },
        green: { course: 'Pre Math 1', room: 'Room 34', instructor: 'Ms Ruqiya Ghafoor' }
    },

    // --- TUESDAY ---
    {
        day: 'Tuesday',
        slot: '1',
        time: '8:30 AM – 9:45 AM',
        blue: { course: 'Functional English', room: 'Room 27', instructor: 'Ms Fasiha' },
        green: { course: 'Prog Fundamentals (Lab)', room: 'Room 02 (Lab 02)', instructor: 'Mr Khaleeq' }
    },
    {
        day: 'Tuesday',
        slot: '2',
        time: '9:50 AM – 11:05 AM',
        blue: { course: 'Applied Physics (Lab)', room: 'Room 27', instructor: 'Mr Talha Ijaz' },
        green: { course: 'Pak Studies', room: 'Room 29', instructor: 'Mr Shoaib' }
    },
    {
        day: 'Tuesday',
        slot: '3',
        time: '11:10 AM – 12:25 PM',
        blue: { course: 'AICT Lab', room: 'Room 01 (Lab 01)', instructor: 'Mr Rehan' },
        green: { course: 'Functional English', room: 'Room 29', instructor: 'Ms Hafsa' }
    },
    {
        day: 'Tuesday',
        slot: '4',
        time: '12:30 PM – 1:45 PM (Prayer 1:45–2:00 PM)',
        isBreak: true,
        blue: { course: 'AICT (Theory) / Prayer Break', room: 'Room 27', instructor: 'Dr Neelofar' },
        green: { course: 'Prayer Break', room: '-', instructor: 'Break' }
    },
    {
        day: 'Tuesday',
        slot: '5',
        time: '2:00 PM – 3:15 PM',
        blue: { course: 'Pak Studies', room: 'Room 27', instructor: 'Mr Shoaib' },
        green: { course: 'Applied Physics (Lab)', room: 'Room 29', instructor: 'Mr Afraz Danish' }
    },
    {
        day: 'Tuesday',
        slot: '6',
        time: '3:15 PM – 4:30 PM',
        blue: { course: 'Applied Physics (Lab)', room: 'Room 27', instructor: 'Mr Talha Ijaz' },
        green: { course: 'Islamic Studies', room: 'Room 29', instructor: 'Ms Farhana Mustafa' }
    },

    // --- WEDNESDAY ---
    {
        day: 'Wednesday',
        slot: '1',
        time: '8:30 AM – 9:45 AM',
        blue: { course: 'Functional English', room: 'Room 27', instructor: 'Ms Fasiha' },
        green: { course: 'Prog Fundamentals (Theory)', room: 'Room 29', instructor: 'Mr Khaleeq' }
    },
    {
        day: 'Wednesday',
        slot: '2',
        time: '9:50 AM – 11:05 AM',
        blue: { course: 'Applied Physics (Theory)', room: 'Room 27', instructor: 'Mr Nadeem' },
        green: { course: 'AICT (Lab)', room: 'Room 02 (Lab 02)', instructor: 'Mr Rehan' }
    },
    {
        day: 'Wednesday',
        slot: '3',
        time: '11:10 AM – 12:25 PM',
        blue: { course: 'Free Slot', room: '-', instructor: 'Free' },
        green: { course: 'Free Slot', room: '-', instructor: 'Free' }
    },
    {
        day: 'Wednesday',
        slot: '4',
        time: '12:30 PM – 1:45 PM (Prayer 1:45–2:00 PM)',
        isBreak: true,
        blue: { course: 'Prog Fundamentals (Lab)', room: 'Room 01 (Lab 01)', instructor: 'Ms Sadia Zahra' },
        green: { course: 'Prog Fundamentals (Theory)', room: 'Room 29', instructor: 'Mr Khaleeq' }
    },
    {
        day: 'Wednesday',
        slot: '5',
        time: '2:00 PM – 3:15 PM',
        blue: { course: 'Islamic Studies', room: 'Room 27', instructor: 'Ms Farhana Mustafa' },
        green: { course: 'Pak Studies', room: 'Room 29', instructor: 'Mr Shoaib' }
    },
    {
        day: 'Wednesday',
        slot: '6',
        time: '3:15 PM – 4:30 PM',
        blue: { course: 'Applied Physics (Theory)', room: 'Room 27', instructor: 'Mr Nadeem' },
        green: { course: 'Islamic Studies', room: 'Room 29', instructor: 'Ms Farhana Mustafa' }
    },

    // --- THURSDAY ---
    {
        day: 'Thursday',
        slot: '1',
        time: '8:30 AM – 9:45 AM',
        blue: { course: 'Free Slot', room: '-', instructor: 'Free' },
        green: { course: 'Free Slot', room: '-', instructor: 'Free' }
    },
    {
        day: 'Thursday',
        slot: '2',
        time: '9:50 AM – 11:05 AM',
        blue: { course: 'Free Slot', room: '-', instructor: 'Free' },
        green: { course: 'Free Slot', room: '-', instructor: 'Free' }
    },
    {
        day: 'Thursday',
        slot: '3',
        time: '11:10 AM – 12:25 PM',
        blue: { course: 'Free Slot', room: '-', instructor: 'Free' },
        green: { course: 'Free Slot', room: '-', instructor: 'Free' }
    },
    {
        day: 'Thursday',
        slot: '4',
        time: '12:30 PM – 1:45 PM (Prayer 1:45–2:00 PM)',
        isBreak: true,
        blue: { course: 'Prayer Break', room: '-', instructor: 'Break' },
        green: { course: 'Prayer Break', room: '-', instructor: 'Break' }
    },
    {
        day: 'Thursday',
        slot: '5',
        time: '2:00 PM – 3:15 PM',
        blue: { course: 'Free Slot', room: '-', instructor: 'Free' },
        green: { course: 'Free Slot', room: '-', instructor: 'Free' }
    },
    {
        day: 'Thursday',
        slot: '6',
        time: '3:15 PM – 4:30 PM',
        blue: { course: 'Free Slot', room: '-', instructor: 'Free' },
        green: { course: 'Free Slot', room: '-', instructor: 'Free' }
    },

    // --- FRIDAY ---
    {
        day: 'Friday',
        slot: '1',
        time: '8:30 AM – 9:45 AM',
        blue: { course: 'Prog Fundamentals (Theory)', room: 'Room 27', instructor: 'Ms Sadia Zahra' },
        green: { course: 'Applied Physics (Lab)', room: 'Room 29', instructor: 'Mr Afraz Danish' }
    },
    {
        day: 'Friday',
        slot: '2',
        time: '9:50 AM – 11:05 AM',
        blue: { course: 'Prog Fundamentals (Theory)', room: 'Room 27', instructor: 'Ms Sadia Zahra' },
        green: { course: 'Prog Fundamentals (Lab)', room: 'Room 14 (Lab 06)', instructor: 'Mr Khaleeq' }
    },
    {
        day: 'Friday',
        slot: '3',
        time: '11:10 AM – 12:25 PM',
        blue: { course: 'AICT (Lab)', room: 'Room 02 (Lab 02)', instructor: 'Mr Rehan' },
        green: { course: 'AICT (Theory)', room: 'Room 29', instructor: 'Dr Neelofar' }
    },
    {
        day: 'Friday',
        slot: '4',
        time: '12:30 PM – 1:45 PM (Prayer 1:45–2:00 PM)',
        isBreak: true,
        blue: { course: 'Islamic Studies', room: 'Room 27', instructor: 'Ms Farhana Mustafa' },
        green: { course: 'AICT (Theory)', room: 'Room 29', instructor: 'Dr Nelofar Aslam' }
    },
    {
        day: 'Friday',
        slot: '5',
        time: '2:00 PM – 3:15 PM',
        blue: { course: 'Free Slot', room: '-', instructor: 'Free' },
        green: { course: 'Applied Physics (Theory)', room: 'Room 29', instructor: 'Mr Nadeem' }
    }
];

const daysList = ['All Days', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function Timetable() {
    const [selectedSection, setSelectedSection] = useState('BSCS 1-Blue');
    const [selectedDay, setSelectedDay] = useState('All Days');

    const filteredRows = officialTimetableData
        .filter((row) => selectedDay === 'All Days' || row.day === selectedDay)
        .map((row) => {
            const sectionData = selectedSection === 'BSCS 1-Blue' ? row.blue : row.green;
            return {
                row,
                sectionData,
                isBreak: Boolean(row.isBreak),
                isFree: sectionData.course === 'Free Slot'
            };
        });

    return (
        <div className="academic-view-container animate-slide-up">
            <div className="card academic-table-card">
                <div className="academic-header">
                    <div className="academic-title-group">
                        <div className="academic-title-row">
                            <CalendarDays size={18} />
                            <h2>Timetable</h2>
                        </div>
                        <div className="academic-meta-badges">
                            <span className="meta-chip">Sem 1</span>
                            <span className="meta-chip">{selectedSection}</span>
                            <span className="meta-chip">{selectedDay}</span>
                        </div>
                    </div>

                    <div className="semester-switcher" role="group" aria-label="Sample timetable section">
                        <button
                            type="button"
                            className={`semester-pill ${selectedSection === 'BSCS 1-Blue' ? 'active' : ''}`}
                            onClick={() => setSelectedSection('BSCS 1-Blue')}
                        >
                            BSCS 1-Blue
                        </button>
                        <button
                            type="button"
                            className={`semester-pill ${selectedSection === 'BSCS 1-Green' ? 'active' : ''}`}
                            onClick={() => setSelectedSection('BSCS 1-Green')}
                        >
                            BSCS 1-Green
                        </button>
                    </div>
                </div>

                <div className="academic-toolbar-row">
                <div className="semester-switcher" role="group" aria-label="Filter timetable by day">
                        {daysList.map((day) => (
                            <button
                                key={day}
                                type="button"
                                className={`semester-pill ${selectedDay === day ? 'active' : ''}`}
                                onClick={() => setSelectedDay(day)}
                            >
                                {day}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="academic-table-scroll">
                    <table className="academic-table">
                        <thead>
                            <tr>
                                <th style={{ width: '110px' }}>Day</th>
                                <th style={{ width: '70px' }}>Slot</th>
                                <th style={{ width: '215px' }}>Time</th>
                                <th>Course ({selectedSection})</th>
                                <th style={{ width: '170px' }}>Room</th>
                                <th style={{ width: '190px' }}>Instructor</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRows.map(({ row, sectionData, isBreak, isFree }) => {
                                return (
                                    <tr
                                        key={`${row.day}-${row.slot}`}
                                        style={{
                                            background: isBreak
                                                ? 'var(--bg-subtle)'
                                                : isFree
                                                    ? 'var(--bg-subtle)'
                                                    : undefined,
                                            opacity: isFree ? 0.65 : 1
                                        }}
                                    >
                                        <td>
                                            <span className="week-badge">{row.day}</span>
                                        </td>
                                        <td>
                                            <span style={{ fontWeight: 800, fontSize: '12px' }}>#{row.slot}</span>
                                        </td>
                                        <td style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                                <Clock size={12} style={{ color: 'var(--text-muted)' }} />
                                                {row.time}
                                            </span>
                                        </td>
                                        <td className="topic-cell">
                                            {sectionData.course}
                                        </td>
                                        <td>
                                            {sectionData.room !== '-' ? (
                                                <span className="meta-chip">
                                                    <MapPin size={11} /> {sectionData.room}
                                                </span>
                                            ) : (
                                                <span style={{ color: 'var(--text-muted)' }}>—</span>
                                            )}
                                        </td>
                                        <td>
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                                <User size={12} style={{ color: 'var(--text-muted)' }} />
                                                {sectionData.instructor}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                <div className="timetable-cards-grid">
                    {filteredRows.map(({ row, sectionData, isBreak, isFree }) => (
                        <TimetableRowCard
                            key={`${row.day}-${row.slot}`}
                            row={row}
                            sectionData={sectionData}
                            isBreak={isBreak}
                            isFree={isFree}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}