export const capitalize = (value) => (value ? value.charAt(0).toUpperCase() + value.slice(1) : '');

export const getQuietPriorityTone = (value) => {
    const clean = String(value || 'medium').toLowerCase();
    if (clean === 'now' || clean === 'high' || clean === 'medium' || clean === 'low') {
        return `quiet-prio-${clean}`;
    }
    return 'quiet-prio-custom';
};
