import { cn } from "@/lib/utils"
import "@/styles/components/StatusBadge.css"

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
}

export function StatusBadge({ status, className }) {
    const config = statusConfig[status] || statusConfig.pending

    return (
        <span
            className={cn(
                "status-badge",
                config.className,
                className
            )}
        >
            {config.label}
        </span>
    )
}
