import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Clock, Calendar, Archive, Sparkles } from 'lucide-react';
import './Navbar.css';
import NamazIndicator from './NamazIndicator';

const namazTimings = [
    { name: 'Fajr', time: '05:12' },
    { name: 'Dhuhr', time: '12:08' },
    { name: 'Asr', time: '15:20' },
    { name: 'Maghrib', time: '17:32' },
    { name: 'Isha', time: '18:52' }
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

            let nextIndex = namazTimings.findIndex(n => {
                const [h, m] = n.time.split(':').map(Number);
                return h * 60 + m > currentMinutes;
            });

            if (nextIndex === -1) nextIndex = 0;
            const currentIndex = (nextIndex - 1 + namazTimings.length) % namazTimings.length;

            const current = namazTimings[currentIndex];
            const upcoming = namazTimings[nextIndex];

            setCurrentNamaz(current);
            setNextNamaz(upcoming);

            const [targetH, targetM] = upcoming.time.split(':').map(Number);
            const targetDate = new Date();
            targetDate.setHours(targetH, targetM, 0, 0);

            if (targetDate <= now) {
                targetDate.setDate(targetDate.getDate() + 1);
            }

            const diffMs = targetDate - now;
            const hours = Math.floor(diffMs / (1000 * 60 * 60)).toString().padStart(2, '0');
            const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60)).toString().padStart(2, '0');
            const secs = Math.floor((diffMs % (1000 * 60)) / 1000).toString().padStart(2, '0');

            setCountdown(`${hours}:${mins}:${secs}`);
        };

        updateCountdown();
        const interval = setInterval(updateCountdown, 1000);
        return () => clearInterval(interval);
    }, []);

    return (
        <header className="navbar-container">
            <div className="navbar-inner">
                {/* Center Tabs */}
                <nav className="navbar-tabs">
                    <button
                        className={`nav-tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
                        onClick={() => setActiveTab('dashboard')}
                    >
                        <LayoutDashboard size={15} />
                        Dashboard
                    </button>

                    <button
                        className={`nav-tab-btn ${activeTab === 'timetable' ? 'active' : ''}`}
                        onClick={() => setActiveTab('timetable')}
                    >
                        <Clock size={15} />
                        Timetable
                    </button>

                    <button
                        className={`nav-tab-btn ${activeTab === 'calendar' ? 'active' : ''}`}
                        onClick={() => setActiveTab('calendar')}
                    >
                        <Calendar size={15} />
                        University Tasks Calendar
                    </button>

                    <button
                        className="nav-tab-btn basket-tab-btn"
                        onClick={onToggleDoneBasket}
                    >
                        <Archive size={15} />
                        Done Basket
                        <span className="basket-badge-count">
                            {completedCount}
                        </span>
                    </button>

                    {/* AI Command Center Trigger Button */}
                    <button
                        type="button"
                        className={`nav-tab-btn ai-navbar-trigger ${isAICommandOpen ? 'active' : ''}`}
                        onClick={onOpenAICommand}
                        data-tooltip="Updates are comming soon!"
                        data-tooltip-pos="bottom"
                    >
                        <Sparkles size={14} />
                        <span>AI Command</span>
                    </button>
                </nav>

                {/* Right Section: Namaz Widget */}
                <div className="navbar-right">
                    <div className="namaz-live-widget" data-tooltip="Namaz Time"
                        data-tooltip-pos="bottom">
                        <NamazIndicator />

                        <span className="namaz-inline-item">
                            <span className="namaz-label">Now</span>
                            <span className="namaz-name">{currentNamaz.name}</span>
                            <span className="namaz-time">{currentNamaz.time}</span>
                        </span>

                        <span className="namaz-divider"></span>

                        <span className="namaz-inline-item">
                            <span className="namaz-label">Next</span>
                            <span className="namaz-name">{nextNamaz.name}</span>
                            <span className="namaz-time">{nextNamaz.time}</span>
                        </span>

                        <span className="namaz-divider"></span>

                        <span className="namaz-inline-item namaz-countdown">
                            <span className="namaz-label">Remaining</span>
                            <span className="namaz-timer">{countdown}</span>
                        </span>
                    </div>
                </div>
            </div>
        </header>
    );
}