import React from 'react';
import { Clock, MapPin, User } from 'lucide-react';

export default function TimetableRowCard({ row, sectionData, isBreak, isFree }) {
    return (
        <article className={`tt-mobile-card ${isBreak ? 'is-break' : ''} ${isFree ? 'is-free' : ''}`}>
            <div className="tt-mobile-card-head">
                <span className="week-badge">{row.day} · Slot {row.slot}</span>
                <span className="tt-time-text"><Clock size={12} />{row.time}</span>
            </div>
            <h3 className="tt-course-title">{sectionData.course}</h3>
            <div className="tt-meta-row">
                <span className="tt-instructor"><User size={12} />{sectionData.instructor}</span>
                {sectionData.room !== '-' && (
                    <span className="tt-room-pill"><MapPin size={11} />{sectionData.room}</span>
                )}
            </div>
        </article>
    );
}
