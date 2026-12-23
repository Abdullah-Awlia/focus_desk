export const PRAYER_ORDER = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export const DEFAULT_NAMAZ_TIMES = {
    Fajr: '05:40',
    Dhuhr: '12:12',
    Asr: '15:41',
    Maghrib: '17:18',
    Isha: '18:43'
};

export const parseHHMMToMinutes = (hhmm) => {
    if (!hhmm || typeof hhmm !== 'string' || !hhmm.includes(':')) return null;
    const [hStr, mStr] = hhmm.split(':');
    const h = Number(hStr);
    const m = Number(mStr);
    if (Number.isNaN(h) || Number.isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
};

export const formatMinutesTo12h = (totalMins) => {
    const wrapped = ((totalMins % 1440) + 1440) % 1440;
    const h24 = Math.floor(wrapped / 60);
    const mins = wrapped % 60;
    const suffix = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${String(mins).padStart(2, '0')} ${suffix}`;
};

export const resolveCurrentPrayer = (namazTimes, nowMinutes) => {
    const entries = PRAYER_ORDER
        .map((name) => {
            const mins = parseHHMMToMinutes(namazTimes[name]);
            return mins === null ? null : { name, mins };
        })
        .filter(Boolean);

    if (entries.length === 0) {
        return { name: 'Fajr', timeLabel: '5:40 AM', nextName: 'Dhuhr', nextTimeLabel: '12:12 PM' };
    }

    const nextIdx = entries.findIndex((p) => p.mins > nowMinutes);
    const activeIdx = nextIdx === -1
        ? entries.length - 1
        : (nextIdx - 1 + entries.length) % entries.length;

    const current = entries[activeIdx];
    const upcoming = entries[nextIdx === -1 ? 0 : nextIdx];

    return {
        name: current.name,
        timeLabel: formatMinutesTo12h(current.mins),
        nextName: upcoming.name,
        nextTimeLabel: formatMinutesTo12h(upcoming.mins)
    };
};
