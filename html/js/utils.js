// Utility functions
export function cn(...inputs) {
    // Simple class name merger (replaces clsx + twMerge)
    const classes = inputs
        .filter(Boolean)
        .map(input => {
            if (typeof input === 'string') return input;
            if (typeof input === 'object' && input !== null) {
                return Object.entries(input)
                    .filter(([_, value]) => value)
                    .map(([key]) => key)
                    .join(' ');
            }
            return '';
        })
        .join(' ')
        .split(' ')
        .filter((v, i, a) => a.indexOf(v) === i) // Remove duplicates
        .join(' ');
    return classes;
}

export function formatDate(date) {
    return new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(new Date(date));
}

export function formatDateTime(date) {
    return new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(date));
}

export function formatRelativeTime(date) {
    const now = new Date();
    const diff = new Date(date).getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

    if (days < 0) return `${Math.abs(days)} days ago`;
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    if (days < 7) return `In ${days} days`;
    return formatDate(date);
}

export function calculateLevel(xp) {
    return Math.floor(xp / 1000) + 1;
}

export function xpToNextLevel(xp) {
    return 1000 - (xp % 1000);
}

export function xpProgress(xp) {
    return (xp % 1000) / 10; // Percentage
}

