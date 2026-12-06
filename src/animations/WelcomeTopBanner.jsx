import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { Sparkles } from 'lucide-react';
import './WelcomeTopBanner.css';

export default function WelcomeTopBanner({
    isReady = true,
    userName = 'Muhammad Abdullah s/o Awlia Khan',
}) {
    const bannerRef = useRef(null);
    const contentRef = useRef(null);

    useLayoutEffect(() => {
        if (!bannerRef.current) return;

        const STRIP_HEIGHT = 6; // Leaves a 6px strip at the top before & after
        const bannerEl = bannerRef.current;
        const retractedY = -(bannerEl.offsetHeight - STRIP_HEIGHT);

        // Lock hidden state immediately before browser paint
        gsap.set(bannerEl, { y: retractedY });
        gsap.set(contentRef.current, { opacity: 0 });

        if (!isReady) return;

        const ctx = gsap.context(() => {
            const tl = gsap.timeline({
                delay: 1.0, // 1-second delay after curtain finishes lifting
            });

            // 1. Drop down from top to bottom
            tl.to(bannerEl, {
                y: 0,
                duration: 0.65,
                ease: 'power3.out',
            })
                .to(
                    contentRef.current,
                    {
                        opacity: 1,
                        duration: 0.35,
                        ease: 'power2.out',
                    },
                    '-=0.35'
                )
                // 2. Hold for 3 seconds, then fade text out
                .to(contentRef.current, {
                    opacity: 0,
                    duration: 0.25,
                    delay: 3.0,
                    ease: 'power2.in',
                })
                // 3. Slide back up, leaving the 6px velvet gradient strip at the top
                .to(
                    bannerEl,
                    {
                        y: retractedY,
                        duration: 0.65,
                        ease: 'expo.inOut',
                    },
                    '-=0.1'
                );
        }, bannerRef);

        return () => ctx.revert();
    }, [isReady]);

    return (
        <div className="welcome-top-banner-wrapper" aria-live="polite">
            <div ref={bannerRef} className="welcome-top-banner">
                <div ref={contentRef} className="welcome-banner-content">
                    <Sparkles size={17} className="welcome-banner-icon" />
                    <span>
                        Welcome back to FocusDesk, <strong>{userName}</strong>!
                    </span>
                </div>
                <div className="welcome-banner-hem" />
            </div>
        </div>
    );
}