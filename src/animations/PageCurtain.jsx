import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import './PageCurtain.css';

export default function PageCurtain({ onComplete }) {
    const curtainRef = useRef(null);
    const emblemRef = useRef(null);
    const progressRef = useRef(null);
    const onCompleteRef = useRef(onComplete);
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        onCompleteRef.current = onComplete;
    }, [onComplete]);

    useEffect(() => {
        if (!curtainRef.current || !emblemRef.current || !progressRef.current) return;

        const ctx = gsap.context(() => {
            // Ensure curtain starts fully covering the screen
            gsap.set(curtainRef.current, { yPercent: 0 });

            const tl = gsap.timeline({
                onComplete: () => {
                    setVisible(false);
                    if (onCompleteRef.current) onCompleteRef.current();
                },
            });

            tl.fromTo(
                emblemRef.current,
                { opacity: 0, y: 12, scale: 0.95 },
                { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'power3.out' }
            )
                .fromTo(
                    progressRef.current,
                    { scaleX: 0 },
                    { scaleX: 1, duration: 0.45, ease: 'power2.inOut' },
                    '-=0.15'
                )
                .to(emblemRef.current, {
                    opacity: 0,
                    y: -16,
                    duration: 0.22,
                    ease: 'power2.in',
                })
                .to(
                    curtainRef.current,
                    {
                        yPercent: -102, // Slides UP to reveal the screen/theme
                        duration: 0.78,
                        ease: 'expo.inOut',
                    },
                    '-=0.1'
                );
        });

        return () => ctx.revert();
    }, []);

    if (!visible) return null;

    return (
        <div ref={curtainRef} className="velvet-curtain-overlay" aria-hidden="true">
            <div ref={emblemRef} className="velvet-curtain-emblem">
                <span>FocusDesk</span>
            </div>
            <div className="velvet-curtain-bar">
                <div ref={progressRef} className="velvet-curtain-progress" />
            </div>
            <div className="velvet-curtain-hem" />
        </div>
    );
}