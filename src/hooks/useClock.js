import { useEffect, useState } from 'react';
import { getDayStamp } from '../utils/dates';

export function useClock() {
    const [clockState, setClockState] = useState(() => {
        const d = new Date();
        return {
            minutes: d.getHours() * 60 + d.getMinutes(),
            dayStamp: getDayStamp(d)
        };
    });

    useEffect(() => {
        const tickClock = () => {
            const d = new Date();
            const nextMins = d.getHours() * 60 + d.getMinutes();
            const nextStamp = getDayStamp(d);
            setClockState((prev) =>
                prev.minutes === nextMins && prev.dayStamp === nextStamp
                    ? prev
                    : { minutes: nextMins, dayStamp: nextStamp }
            );
        };
        const id = setInterval(tickClock, 15000);
        window.addEventListener('focus', tickClock);
        return () => {
            clearInterval(id);
            window.removeEventListener('focus', tickClock);
        };
    }, []);

    return clockState;
}
