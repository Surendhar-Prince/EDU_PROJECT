import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { TopBar } from "@/components/shared/TopBar"
import { MetricCard } from "@/components/shared/MetricCard"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { formatRelativeTime, xpProgress } from "@/lib/utils"
import { Trophy, FileText, Target, Zap, ArrowRight, Clock } from "lucide-react"
import { XPChart } from "@/components/analytics/Charts"
import Link from "next/link"

export default async function StudentDashboard() {
    const session = await auth()
    if (!session?.user) return null

    // Fetch student data
    const [assignments, submissions, user] = await Promise.all([
        prisma.assignment.findMany({
            where: { batch: session.user.batch || "" },
            orderBy: { deadline: "asc" },
            take: 5,
        }),
        prisma.submission.findMany({
            where: { studentId: session.user.id },
            include: { assignment: true },
            orderBy: { submittedAt: "desc" },
            take: 5,
        }),
        prisma.user.findUnique({
            where: { id: session.user.id },
            select: { xp: true, level: true },
        }),
    ])

    const pendingCount = assignments.filter(
        (a: any) => !submissions.find((s: any) => s.assignmentId === a.id)
    ).length

    const avgScore = submissions.length
        ? Math.round(
            submissions.reduce((acc: any, s: any) => acc + (s.finalScore || 0), 0) /
            submissions.length
        )
        : 0

    return (
        <div className="min-h-screen">
            <TopBar
                title={`Welcome back, ${session.user.name.split(" ")[0]}!`}
                subtitle="Here's your academic overview"
            />

            <div className="p-6 space-y-6">
                {/* Metrics Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <MetricCard
                        label="Total XP"
                        value={user?.xp || 0}
                        icon={<Zap className="w-5 h-5" />}
                        trend={{ value: 12, isPositive: true }}
                    />
                    <MetricCard
                        label="Current Level"
                        value={user?.level || 1}
                        icon={<Trophy className="w-5 h-5" />}
                    />
                    <MetricCard
                        label="Pending Tasks"
                        value={pendingCount}
                        icon={<FileText className="w-5 h-5" />}
                    />
                    <MetricCard
                        label="Average Score"
                        value={`${avgScore}%`}
                        icon={<Target className="w-5 h-5" />}
                        trend={{ value: 5, isPositive: true }}
                    />
                </div>

                {/* XP Chart */}
                <div className="grid grid-cols-1 gap-6">
                    <XPChart data={[
                        { date: "Jan 1", xp: 100 },
                        { date: "Jan 8", xp: 350 },
                        { date: "Jan 15", xp: 480 },
                        { date: "Jan 22", xp: 800 },
                        { date: "Jan 29", xp: 1250 },
                    ]} />
                </div>

                {/* XP Progress Bar */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-[var(--foreground-muted)]">
                            Level {user?.level || 1} Progress
                        </span>
                        <span className="text-sm text-[var(--primary)]">
                            {user?.xp || 0} / {((user?.level || 1) * 1000)} XP
                        </span>
                    </div>
                    <div className="h-3 bg-[var(--border)] rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-[var(--primary)] to-[#a78bfa] rounded-full transition-all duration-500"
                            style={{ width: `${xpProgress(user?.xp || 0)}%` }}
                        />
                    </div>
                </div>

                {/* Two Column Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Active Assignments */}
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
                        <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
                            <h2 className="font-semibold text-[var(--foreground)]">Active Assignments</h2>
                            <Link
                                href="/student/assignments"
                                className="text-sm text-[var(--primary)] hover:underline flex items-center gap-1"
                            >
                                View all <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                        <div className="divide-y divide-[var(--border)]">
                            {assignments.length === 0 ? (
                                <div className="p-6 text-center text-[var(--foreground-muted)]">
                                    No active assignments
                                </div>
                            ) : (
                                assignments.slice(0, 4).map((assignment: any) => {
                                    const submitted = submissions.find(
                                        (s: any) => s.assignmentId === assignment.id
                                    )
                                    return (
                                        <Link
                                            key={assignment.id}
                                            href={`/student/submit/${assignment.id}`}
                                            className="flex items-center justify-between p-4 hover:bg-[var(--card-hover)] transition-colors"
                                        >
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-[var(--foreground)] truncate">
                                                    {assignment.title}
                                                </p>
                                                <div className="flex items-center gap-2 mt-1 text-sm text-[var(--foreground-muted)]">
                                                    <Clock className="w-4 h-4" />
                                                    <span>{formatRelativeTime(assignment.deadline)}</span>
                                                </div>
                                            </div>
                                            <StatusBadge
                                                status={submitted ? (submitted.status.toLowerCase() as "pending" | "graded") : "pending"}
                                            />
                                        </Link>
                                    )
                                })
                            )}
                        </div>
                    </div>

                    {/* Recent Submissions */}
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
                        <div className="px-6 py-4 border-b border-[var(--border)]">
                            <h2 className="font-semibold text-[var(--foreground)]">Recent Submissions</h2>
                        </div>
                        <div className="divide-y divide-[var(--border)]">
                            {submissions.length === 0 ? (
                                <div className="p-6 text-center text-[var(--foreground-muted)]">
                                    No submissions yet
                                </div>
                            ) : (
                                submissions.slice(0, 4).map((submission: any) => (
                                    <div
                                        key={submission.id}
                                        className="flex items-center justify-between p-4"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-[var(--foreground)] truncate">
                                                {submission.assignment.title}
                                            </p>
                                            <p className="text-sm text-[var(--foreground-muted)]">
                                                Score: {submission.finalScore ?? "Pending"}
                                            </p>
                                        </div>
                                        <StatusBadge
                                            status={submission.status.toLowerCase() as "pending" | "evaluating" | "graded"}
                                        />
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
