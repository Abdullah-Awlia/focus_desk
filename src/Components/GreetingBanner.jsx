import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, CalendarDays, Clock } from 'lucide-react';
import { useSplitTextReveal } from '../animations/useTextAnimations';
import './GreetingBanner.css';

export default function GreetingBanner() {
    const [greeting, setGreeting] = useState('');
    const [currentTime, setCurrentTime] = useState('');
    const [currentDate, setCurrentDate] = useState('');

    const headingRef = useRef(null);
    const quoteRef = useRef(null);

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

    // Animate text reveal securely using GSAP hook
    useSplitTextReveal(headingRef, greeting, { stagger: 0.025, delay: 0.2 });

    return (
        <div className="greeting-banner-container animate-fade banner-fade">
            <div className="greeting-content">
                {/* Greeting */}
                <div className="greeting-left">
                    <Sparkles
                        size={17}
                        className="greeting-sparkle-icon"
                    />

                    <span className="greeting-text">
                        <span
                            ref={headingRef}
                            className="greeting-animated-text"
                            style={{ display: 'inline-block' }}
                        >
                            {greeting}
                        </span>
                        {'! '}
                        <strong className="greeting-user-name">
                            Muhammad Abdullah s/o Awlia Khan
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