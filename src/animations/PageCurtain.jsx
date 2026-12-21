import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import './PageCurtain.css';

// Ensures the curtain only runs once per browser session, never re-triggering on state/tab updates
let hasPlayedBootCurtain = false;

export default function PageCurtain({ onComplete, isReady = true }) {
    const curtainRef = useRef(null);
    const progressRef = useRef(null);
    const onCompleteRef = useRef(onComplete);
    const introTlRef = useRef(null);
    const exitStartedRef = useRef(false);
    const minHoldDoneRef = useRef(false);
    const readyRef = useRef(isReady);

    const [visible, setVisible] = useState(!hasPlayedBootCurtain);
    const [statusText, setStatusText] = useState('Loading workspace');

    useEffect(() => {
        onCompleteRef.current = onComplete;
    }, [onComplete]);

    const finishCurtain = () => {
        hasPlayedBootCurtain = true;
        setVisible(false);
        if (onCompleteRef.current) onCompleteRef.current();
    };

    const triggerExit = () => {
        if (exitStartedRef.current || !curtainRef.current || !progressRef.current) {
            return;
        }
        exitStartedRef.current = true;
        setStatusText('Ready');

        if (introTlRef.current) {
            introTlRef.current.kill();
        }

        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReduced) {
            finishCurtain();
            return;
        }

        const exitTl = gsap.timeline({
            onComplete: finishCurtain,
        });

        exitTl
            .to(progressRef.current, {
                scaleX: 1,
                duration: 0.28,
                ease: 'power2.out',
            })
            .to(
                curtainRef.current,
                {
                    yPercent: -100,
                    duration: 0.6,
                    ease: 'power3.inOut',
                },
                '+=0.04'
            );
    };

    useEffect(() => {
        readyRef.current = isReady;
        if (isReady && minHoldDoneRef.current) {
            triggerExit();
        }
    }, [isReady]);

    useEffect(() => {
        if (hasPlayedBootCurtain) {
            if (onCompleteRef.current) onCompleteRef.current();
            return;
        }
        if (!curtainRef.current || !progressRef.current) return;

        exitStartedRef.current = false;
        minHoldDoneRef.current = false;

        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const ctx = gsap.context(() => {
            gsap.set(curtainRef.current, { yPercent: 0, opacity: 1 });
            gsap.set(progressRef.current, { scaleX: 0, transformOrigin: '0% 50%' });

            if (!prefersReduced) {
                const tl = gsap.timeline();
                tl.to(progressRef.current, {
                    scaleX: 0.55,
                    duration: 0.45,
                    ease: 'power1.out',
                })
                    .to(progressRef.current, {
                        scaleX: 0.82,
                        duration: 1.0,
                        ease: 'power1.out',
                    })
                    .to(progressRef.current, {
                        scaleX: 0.9,
                        duration: 1.6,
                        ease: 'sine.out',
                    });

                introTlRef.current = tl;
            } else {
                gsap.set(progressRef.current, { scaleX: 0.75 });
            }
        });

        const minTimer = setTimeout(() => {
            minHoldDoneRef.current = true;
            if (readyRef.current) {
                triggerExit();
            } else {
                setStatusText('Loading resources…');
            }
        }, 700);

        return () => {
            clearTimeout(minTimer);
            if (introTlRef.current) {
                introTlRef.current.kill();
            }
            ctx.revert();
        };
    }, []);

    if (!visible) return null;

    return (
        <div ref={curtainRef} className="velvet-curtain-overlay" aria-hidden="true">
            <div className="velvet-curtain-emblem">
                <span className="velvet-curtain-svg-wrap" aria-hidden="true">
                    <svg
                        className="velvet-curtain-svg"
                        width="32"
                        height="32"
                        viewBox="0 0 36 36"
                        fill="none"
                    >
                        <rect
                            x="3"
                            y="3"
                            width="30"
                            height="30"
                            rx="8"
                            fill="#16171d"
                            stroke="rgba(255, 255, 255, 0.12)"
                            strokeWidth="1.5"
                        />
                        <path
                            d="M11.2 18.6L15.8 23.2L25 13.2"
                            stroke="#6c75f5"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </span>
                <span className="velvet-curtain-brand-text">FocusDesk</span>
            </div>

            <div className="velvet-curtain-bar">
                <div ref={progressRef} className="velvet-curtain-progress" />
            </div>

            <span className="velvet-curtain-status">{statusText}</span>

            <div className="velvet-curtain-hem" />
        </div>
    );
}