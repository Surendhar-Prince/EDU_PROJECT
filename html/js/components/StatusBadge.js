// StatusBadge component
import { cn } from '../utils.js';

const statusConfig = {
    pending: {
        label: "Pending",
        className: "status-badge--pending",
    },
    evaluating: {
        label: "Evaluating",
        className: "status-badge--evaluating",
    },
    graded: {
        label: "Graded",
        className: "status-badge--graded",
    },
    late: {
        label: "Late",
        className: "status-badge--late",
    },
    success: {
        label: "Success",
        className: "status-badge--success",
    },
    warning: {
        label: "Warning",
        className: "status-badge--warning",
    },
    critical: {
        label: "Critical",
        className: "status-badge--critical",
    },
};

export function createStatusBadge(status, className = '') {
    const config = statusConfig[status] || statusConfig.pending;
    const badge = document.createElement('span');
    badge.className = cn('status-badge', config.className, className);
    badge.textContent = config.label;
    return badge;
}

export function renderStatusBadge(container, status, className = '') {
    const badge = createStatusBadge(status, className);
    if (typeof container === 'string') {
        const el = document.querySelector(container);
        if (el) el.appendChild(badge);
    } else if (container) {
        container.appendChild(badge);
    }
    return badge;
}

