import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, CalendarDays, Clock } from 'lucide-react';
import './GreetingBanner.css';

const USER_NAME = 'Muhammad Abdullah s/o Awlia Khan';
const AFTER_CURTAIN_DELAY_MS = 1200;

export default function GreetingBanner({ curtainLiftCount = 0 }) {
    const [greeting, setGreeting] = useState('');
    const [currentTime, setCurrentTime] = useState('');
    const [currentDate, setCurrentDate] = useState('');
    const [animating, setAnimating] = useState(false);
    const [runId, setRunId] = useState(0);

    const lastHandledLiftRef = useRef(null);

    // Update greeting based on time of day
    useEffect(() => {
        const updateGreeting = () => {
            const hours = new Date().getHours();
            if (hours < 12) {
                setGreeting('Good morning');
            } else if (hours < 18) {
                setGreeting('Good afternoon');
            } else {
                setGreeting('Good evening');
            }
        };

        updateGreeting();
        const interval = setInterval(updateGreeting, 60000);
        return () => clearInterval(interval);
    }, []);

    // Run ONCE after a delay each time the page curtain lifts
    useEffect(() => {
        if (lastHandledLiftRef.current === curtainLiftCount) return;
        lastHandledLiftRef.current = curtainLiftCount;

        setAnimating(false);

        const timer = setTimeout(() => {
            setRunId((id) => id + 1);
            requestAnimationFrame(() => {
                setAnimating(true);
            });
        }, AFTER_CURTAIN_DELAY_MS);

        return () => clearTimeout(timer);
    }, [curtainLiftCount]);

    // Keep the real date and time updated every second
    useEffect(() => {
        const updateDateTime = () => {
            const now = new Date();

            setCurrentTime(
                now.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true
                })
            );

            setCurrentDate(
                now.toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                })
            );
        };

        updateDateTime();
        const interval = setInterval(updateDateTime, 1000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="greeting-banner-container">
            <div className="greeting-content">
                {/* Greeting */}
                <div className="greeting-left">
                    <Sparkles
                        size={17}
                        className="greeting-sparkle-icon"
                    />

                    <span className="greeting-text">
                        <span
                            key={`greeting-${runId}`}
                            className={`greeting-underline-target ${animating ? 'is-animating' : ''}`}
                        >
                            {greeting}
                        </span>
                        {'! '}
                        <strong
                            key={`name-${runId}`}
                            className={`greeting-user-name ${animating ? 'is-border-animating' : ''}`}
                        >
                            {USER_NAME}
                        </strong>
                    </span>
                </div>

                {/* Date and Time */}
                <div className="greeting-right">
                    <div className="greeting-date">
                        <CalendarDays size={14} />
                        <span>{currentDate}</span>
                    </div>

                    <span className="greeting-meta-divider"></span>

                    <div className="greeting-time-badge">
                        <Clock size={14} />
                        <span>{currentTime}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}