import React, { useRef } from 'react';
import gsap from 'gsap';

/**
 * Tactile Button / Card Wrapper
 * Adds playful spring hover lift & satisfying active click squish.
 */
export function GsapInteractive({
    children,
    className = '',
    style = {},
    hoverScale = 1.03,
    hoverY = -3,
    activeScale = 0.94,
    onClick,
    ...props
}) {
    const elRef = useRef(null);

    const handleMouseEnter = () => {
        gsap.to(elRef.current, {
            scale: hoverScale,
            y: hoverY,
            duration: 0.25,
            ease: 'power2.out',
        });
    };

    const handleMouseLeave = () => {
        gsap.to(elRef.current, {
            scale: 1,
            y: 0,
            duration: 0.35,
            ease: 'elastic.out(1, 0.5)',
        });
    };

    const handleMouseDown = () => {
        gsap.to(elRef.current, {
            scale: activeScale,
            y: 1,
            duration: 0.12,
            ease: 'power2.in',
        });
    };

    const handleMouseUp = () => {
        gsap.to(elRef.current, {
            scale: hoverScale,
            y: hoverY,
            duration: 0.3,
            ease: 'back.out(2)',
        });
    };

    return (
        <div
            ref={elRef}
            className={className}
            style={{ display: 'inline-block', cursor: 'pointer', ...style }}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onClick={onClick}
            {...props}
        >
            {children}
        </div>
    );
}

/**
 * Fun Celebratory Confetti Explosion (Call on Task Done!)
 * Spawns 18 colorful GSAP particles bursting outward from (x, y) screen coordinates.
 */
export function triggerConfettiBurst(x = window.innerWidth / 2, y = window.innerHeight / 2) {
    const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#8b5cf6'];
    const container = document.body;

    for (let i = 0; i < 18; i++) {
        const particle = document.createElement('div');
        const size = Math.random() * 8 + 5;
        particle.style.position = 'fixed';
        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
        particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        particle.style.pointerEvents = 'none';
        particle.style.zIndex = '9999';
        container.appendChild(particle);

        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 110 + 45;
        const destX = Math.cos(angle) * velocity;
        const destY = Math.sin(angle) * velocity - 30;

        gsap.to(particle, {
            x: destX,
            y: destY + 60, // subtle gravity drop
            rotation: Math.random() * 360,
            opacity: 0,
            scale: 0.4,
            duration: 0.75 + Math.random() * 0.35,
            ease: 'power3.out',
            onComplete: () => particle.remove(),
        });
    }
}