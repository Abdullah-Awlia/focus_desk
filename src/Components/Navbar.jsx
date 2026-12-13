import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Clock, Calendar, Archive, Sparkles } from 'lucide-react';
import './Navbar.css';
import NamazIndicator from './NamazIndicator';

const namazTimings = [
    { name: 'Fajr', hours24: 5, minutes: 12, display12: '5:12 AM' },
    { name: 'Dhuhr', hours24: 12, minutes: 8, display12: '12:08 PM' },
    { name: 'Asr', hours24: 15, minutes: 20, display12: '3:20 PM' },
    { name: 'Maghrib', hours24: 17, minutes: 32, display12: '5:32 PM' },
    { name: 'Isha', hours24: 18, minutes: 52, display12: '6:52 PM' }
];

export default function Navbar({
    activeTab,
    setActiveTab,
    onToggleDoneBasket,
    completedCount,
    onOpenAICommand,
    isAICommandOpen
}) {
    const [currentNamaz, setCurrentNamaz] = useState(namazTimings[0]);
    const [nextNamaz, setNextNamaz] = useState(namazTimings[1]);
    const [countdown, setCountdown] = useState('00:00:00');

    useEffect(() => {
        const updateCountdown = () => {
            const now = new Date();
            const currentMinutes = now.getHours() * 60 + now.getMinutes();

            let nextIndex = namazTimings.findIndex((n) => n.hours24 * 60 + n.minutes > currentMinutes);
            let rolledOver = false;

            if (nextIndex === -1) {
                nextIndex = 0;
                rolledOver = true;
            }

            const currentIndex = (nextIndex - 1 + namazTimings.length) % namazTimings.length;
            setCurrentNamaz(namazTimings[currentIndex]);
            setNextNamaz(namazTimings[nextIndex]);

            const target = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate() + (rolledOver ? 1 : 0),
                namazTimings[nextIndex].hours24,
                namazTimings[nextIndex].minutes,
                0,
                0
            );

            const diffMs = Math.max(0, target.getTime() - now.getTime());
            const hours = Math.floor(diffMs / 3600000).toString().padStart(2, '0');
            const mins = Math.floor((diffMs % 3600000) / 60000).toString().padStart(2, '0');
            const secs = Math.floor((diffMs % 60000) / 1000).toString().padStart(2, '0');

            setCountdown(`${hours}:${mins}:${secs}`);
        };

        updateCountdown();
        const interval = setInterval(updateCountdown, 1000);
        return () => clearInterval(interval);
    }, []);

    return (
        <header className="navbar-container">
            <div className="navbar-inner">
                <nav className="navbar-tabs" aria-label="Primary Navigation">
                    <button
                        type="button"
                        className={`nav-tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
                        onClick={() => setActiveTab('dashboard')}
                    >
                        <LayoutDashboard size={14} />
                        <span>Dashboard</span>
                    </button>

                    <button
                        type="button"
                        className={`nav-tab-btn ${activeTab === 'timetable' ? 'active' : ''}`}
                        onClick={() => setActiveTab('timetable')}
                    >
                        <Clock size={14} />
                        <span>Timetable</span>
                    </button>

                    <button
                        type="button"
                        className={`nav-tab-btn ${activeTab === 'calendar' ? 'active' : ''}`}
                        onClick={() => setActiveTab('calendar')}
                    >
                        <Calendar size={14} />
                        <span>Calendar</span>
                    </button>


                    <button
                        type="button"
                        className="nav-tab-btn basket-tab-btn"
                        onClick={onToggleDoneBasket}
                    >
                        <Archive size={14} />
                        <span>Done</span>
                        <span className="basket-badge-count">{completedCount}</span>
                    </button>


                    <button
                        type="button"
                        className={`nav-tab-btn ai-navbar-trigger`}
                        onClick={onOpenAICommand}
                    >
                        <Sparkles size={14} />
                        <span>Command (Coming Soon!)</span>
                    </button>
                </nav>

                <div className="navbar-right">
                    <div className="namaz-live-widget" aria-label="12-hour Namaz schedule">
                        <NamazIndicator />

                        <span className="namaz-inline-item">
                            <span className="namaz-label">Now</span>
                            <span className="namaz-name">{currentNamaz.name}</span>
                            <span className="namaz-time">{currentNamaz.display12}</span>
                        </span>

                        <span className="namaz-divider" />

                        <span className="namaz-inline-item">
                            <span className="namaz-label">Next</span>
                            <span className="namaz-name">{nextNamaz.name}</span>
                            <span className="namaz-time">{nextNamaz.display12}</span>
                        </span>

                        <span className="namaz-divider" />

                        <span className="namaz-inline-item namaz-countdown">
                            <span className="namaz-label">Left</span>
                            <span className="namaz-timer">{countdown}</span>
                        </span>
                    </div>
                </div>
            </div>
        </header>
    );
}