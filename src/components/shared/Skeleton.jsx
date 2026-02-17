import { cn } from "@/lib/utils"
// import "../styles/components/Skeleton.css" // This will be imported globally or via globals.css for now since skeleton was already global
// But I'll import it just in case:
import "@/styles/components/Skeleton.css"

export function Skeleton({ className }) {
    return <div className={cn("skeleton", className)} />
}

export function CardSkeleton({ className }) {
    return (
        <div className={cn("skeleton-card", className)}>
            <div className="skeleton-card__header">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-8 w-8 rounded-lg" />
            </div>
            <Skeleton className="h-8 w-24 mb-2" />
            <Skeleton className="h-4 w-16" />
        </div>
    )
}

export function TableSkeleton({ rows = 5 }) {
    return (
        <div className="skeleton-table">
            {/* Header */}
            <div className="skeleton-table__header">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-20 ml-auto" />
            </div>

            {/* Rows */}
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="skeleton-table__row">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-6 w-16 rounded-full ml-auto" />
                </div>
            ))}
        </div>
    )
}

export function ProfileSkeleton() {
    return (
        <div className="skeleton-profile">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="skeleton-profile__details">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
            </div>
        </div>
    )
}

export function DashboardGridSkeleton() {
    return (
        <div className="skeleton-dashboard-grid">
            {Array.from({ length: 4 }).map((_, i) => (
                <CardSkeleton key={i} />
            ))}
        </div>
    )
}
