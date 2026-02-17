import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { TopBar } from "@/components/shared/TopBar"
import { MetricCard } from "@/components/shared/MetricCard"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { formatRelativeTime } from "@/lib/utils"
// import { FileText, ClipboardCheck, Clock, Users, ArrowRight } from "lucide-react" // Importing icons below as component props directly or using in JSX
import { FileText, ClipboardCheck, Clock, Users, ArrowRight } from "lucide-react"
import Link from "next/link"
import "@/styles/pages/StaffDashboard.css"

export default async function StaffDashboard() {
    const session = await auth()
    if (!session?.user) return null

    // Fetch staff data
    const [assignments, pendingSubmissions] = await Promise.all([
        prisma.assignment.findMany({
            where: { createdById: session.user.id },
            orderBy: { createdAt: "desc" },
            take: 5,
            include: {
                _count: { select: { submissions: true } },
            },
        }),
        prisma.submission.findMany({
            where: {
                status: { in: ["PENDING", "EVALUATING"] },
                assignment: { createdById: session.user.id },
            },
            include: {
                student: { select: { name: true, regNumber: true } },
                assignment: { select: { title: true } },
            },
            orderBy: { submittedAt: "asc" },
            take: 10,
        }),
    ])

    const totalAssignments = await prisma.assignment.count({
        where: { createdById: session.user.id },
    })

    const gradedToday = await prisma.evaluation.count({
        where: {
            evaluatorId: session.user.id,
            gradedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        },
    })

    return (
        <div className="min-h-screen">
            <TopBar
                title={`Welcome, ${session.user.name}`}
                subtitle="Manage assignments and grade submissions"
            />

            <div className="dashboard-container">
                {/* Metrics */}
                <div className="dashboard-metrics-grid">
                    <MetricCard
                        label="Total Assignments"
                        value={totalAssignments}
                        icon={<FileText className="w-5 h-5" />}
                        className="bg-card border-border"
                    />
                    <MetricCard
                        label="Pending Reviews"
                        value={pendingSubmissions.length}
                        icon={<ClipboardCheck className="w-5 h-5" />}
                    />
                    <MetricCard
                        label="Graded Today"
                        value={gradedToday}
                        icon={<Clock className="w-5 h-5" />}
                    />
                    <MetricCard
                        label="Active Students"
                        value={
                            new Set(pendingSubmissions.map((s) => s.student.regNumber)).size
                        }
                        icon={<Users className="w-5 h-5" />}
                    />
                </div>

                {/* Two Column Layout */}
                <div className="dashboard-content-grid">
                    {/* Grading Queue */}
                    <div className="dashboard-card">
                        <div className="dashboard-card-header">
                            <h2 className="dashboard-card-title">Grading Queue</h2>
                            <Link
                                href="/staff/grading"
                                className="dashboard-card-link"
                            >
                                View all <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                        <div className="dashboard-list">
                            {pendingSubmissions.length === 0 ? (
                                <div className="dashboard-empty-state">
                                    No pending submissions
                                </div>
                            ) : (
                                pendingSubmissions.slice(0, 5).map((submission) => (
                                    <Link
                                        key={submission.id}
                                        href={`/staff/grading/${submission.id}`}
                                        className="dashboard-list-item"
                                    >
                                        <div className="dashboard-item-content">
                                            <p className="dashboard-item-title">
                                                {submission.assignment.title}
                                            </p>
                                            <p className="dashboard-item-subtitle">
                                                by {submission.student.name} ({submission.student.regNumber})
                                            </p>
                                        </div>
                                        <StatusBadge status={submission.status.toLowerCase()} />
                                    </Link>
                                ))
                            )}
                        </div>
                    </div>

                    {/* My Assignments */}
                    <div className="dashboard-card">
                        <div className="dashboard-card-header">
                            <h2 className="dashboard-card-title">My Assignments</h2>
                            <Link
                                href="/staff/assignments/create"
                                className="dashboard-card-link dashboard-card-link-primary"
                            >
                                Create New <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                        <div className="dashboard-list">
                            {assignments.length === 0 ? (
                                <div className="dashboard-empty-state">
                                    No assignments created yet
                                </div>
                            ) : (
                                assignments.map((assignment) => (
                                    <Link
                                        key={assignment.id}
                                        href={`/staff/assignments/${assignment.id}`}
                                        className="dashboard-list-item"
                                    >
                                        <div className="dashboard-item-content">
                                            <p className="dashboard-item-title">
                                                {assignment.title}
                                            </p>
                                            <div className="dashboard-item-meta">
                                                <span>{assignment._count.submissions} submissions</span>
                                                <span>•</span>
                                                <span>Due {formatRelativeTime(assignment.deadline)}</span>
                                            </div>
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
