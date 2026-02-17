import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { TopBar } from "@/components/shared/TopBar"
import { MetricCard } from "@/components/shared/MetricCard"
import { Users, AlertTriangle, TrendingDown, Award, ArrowRight } from "lucide-react"
import Link from "next/link"

export default async function HODConsole() {
    const session = await auth()
    if (!session?.user) return null

    // Fetch HOD data
    const [totalStudents, totalAlerts, criticalAlerts, topPerformers] = await Promise.all([
        prisma.user.count({ where: { role: "STUDENT" } }),
        prisma.alert.count({ where: { isResolved: false } }),
        prisma.alert.findMany({
            where: { severity: "CRITICAL", isResolved: false },
            include: { user: { select: { name: true, regNumber: true, batch: true } } },
            orderBy: { createdAt: "desc" },
            take: 5,
        }),
        prisma.user.findMany({
            where: { role: "STUDENT" },
            orderBy: { xp: "desc" },
            take: 5,
            select: { id: true, name: true, regNumber: true, batch: true, xp: true, level: true },
        }),
    ])

    const atRiskStudents = await prisma.user.findMany({
        where: {
            role: "STUDENT",
            submissions: {
                some: { finalScore: { lt: 40 } },
            },
        },
        take: 5,
        select: { id: true, name: true, regNumber: true, batch: true },
    })

    return (
        <div className="min-h-screen">
            <TopBar
                title="HOD Console"
                subtitle="Department overview and intervention monitoring"
            />

            <div className="p-6 space-y-6">
                {/* Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <MetricCard
                        label="Total Students"
                        value={totalStudents}
                        icon={<Users className="w-5 h-5" />}
                    />
                    <MetricCard
                        label="Active Alerts"
                        value={totalAlerts}
                        icon={<AlertTriangle className="w-5 h-5" />}
                    />
                    <MetricCard
                        label="At-Risk Students"
                        value={atRiskStudents.length}
                        icon={<TrendingDown className="w-5 h-5" />}
                    />
                    <MetricCard
                        label="Top Performer XP"
                        value={topPerformers[0]?.xp || 0}
                        icon={<Award className="w-5 h-5" />}
                    />
                </div>

                {/* 3-Column Monitor Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Critical Alerts */}
                    <div className="rounded-xl border border-[var(--destructive)]/30 bg-[var(--card)] overflow-hidden">
                        <div className="px-6 py-4 border-b border-[var(--border)] bg-[var(--destructive)]/10">
                            <h2 className="font-semibold text-[var(--destructive)] flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5" />
                                Critical Alerts
                            </h2>
                        </div>
                        <div className="divide-y divide-[var(--border)]">
                            {criticalAlerts.length === 0 ? (
                                <div className="p-6 text-center text-[var(--foreground-muted)]">
                                    No critical alerts
                                </div>
                            ) : (
                                criticalAlerts.map((alert) => (
                                    <div key={alert.id} className="p-4">
                                        <p className="font-medium text-[var(--foreground)]">{alert.message}</p>
                                        <p className="text-sm text-[var(--foreground-muted)] mt-1">
                                            {alert.user.name} ({alert.user.regNumber}) • {alert.user.batch}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                        <Link
                            href="/hod/alerts"
                            className="block px-6 py-3 text-center text-sm text-[var(--destructive)] hover:bg-[var(--destructive)]/10 border-t border-[var(--border)]"
                        >
                            View All Alerts <ArrowRight className="w-4 h-4 inline ml-1" />
                        </Link>
                    </div>

                    {/* At-Risk Students */}
                    <div className="rounded-xl border border-[var(--warning)]/30 bg-[var(--card)] overflow-hidden">
                        <div className="px-6 py-4 border-b border-[var(--border)] bg-[var(--warning)]/10">
                            <h2 className="font-semibold text-[var(--warning)] flex items-center gap-2">
                                <TrendingDown className="w-5 h-5" />
                                At-Risk Students
                            </h2>
                        </div>
                        <div className="divide-y divide-[var(--border)]">
                            {atRiskStudents.length === 0 ? (
                                <div className="p-6 text-center text-[var(--foreground-muted)]">
                                    No at-risk students
                                </div>
                            ) : (
                                atRiskStudents.map((student) => (
                                    <div key={student.id} className="p-4 flex items-center justify-between">
                                        <div>
                                            <p className="font-medium text-[var(--foreground)]">{student.name}</p>
                                            <p className="text-sm text-[var(--foreground-muted)]">
                                                {student.regNumber} • {student.batch}
                                            </p>
                                        </div>
                                        <span className="text-[var(--warning)] text-sm font-medium">
                                            Low Score
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                        <Link
                            href="/hod/students"
                            className="block px-6 py-3 text-center text-sm text-[var(--warning)] hover:bg-[var(--warning)]/10 border-t border-[var(--border)]"
                        >
                            View All Students <ArrowRight className="w-4 h-4 inline ml-1" />
                        </Link>
                    </div>

                    {/* Top Performers */}
                    <div className="rounded-xl border border-[var(--success)]/30 bg-[var(--card)] overflow-hidden">
                        <div className="px-6 py-4 border-b border-[var(--border)] bg-[var(--success)]/10">
                            <h2 className="font-semibold text-[var(--success)] flex items-center gap-2">
                                <Award className="w-5 h-5" />
                                Top Performers
                            </h2>
                        </div>
                        <div className="divide-y divide-[var(--border)]">
                            {topPerformers.map((student, idx) => (
                                <div key={student.id} className="p-4 flex items-center gap-4">
                                    <span className="w-8 h-8 rounded-full bg-[var(--success)]/10 text-[var(--success)] flex items-center justify-center font-bold text-sm">
                                        #{idx + 1}
                                    </span>
                                    <div className="flex-1">
                                        <p className="font-medium text-[var(--foreground)]">{student.name}</p>
                                        <p className="text-sm text-[var(--foreground-muted)]">
                                            Level {student.level} • {student.xp} XP
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <Link
                            href="/hod/reports"
                            className="block px-6 py-3 text-center text-sm text-[var(--success)] hover:bg-[var(--success)]/10 border-t border-[var(--border)]"
                        >
                            View Reports <ArrowRight className="w-4 h-4 inline ml-1" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
