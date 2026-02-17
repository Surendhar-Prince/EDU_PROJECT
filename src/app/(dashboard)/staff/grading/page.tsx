import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { TopBar } from "@/components/shared/TopBar"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { formatRelativeTime } from "@/lib/utils"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export default async function GradingQueuePage() {
    const session = await auth()
    if (!session) return null

    const pendingSubmissions = await prisma.submission.findMany({
        where: {
            status: { in: ["PENDING", "EVALUATING"] },
            assignment: { createdById: session.user.id },
        },
        include: {
            student: { select: { name: true, regNumber: true } },
            assignment: { select: { title: true, deadline: true } },
        },
        orderBy: { submittedAt: "asc" },
    })

    return (
        <div className="min-h-screen">
            <TopBar title="Grading Queue" subtitle="Submissions waiting for your review" />

            <div className="p-6">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
                    <div className="grid grid-cols-4 gap-4 p-4 border-b border-[var(--border)] text-sm font-medium text-[var(--foreground-muted)]">
                        <div className="col-span-1">Task</div>
                        <div className="col-span-1">Student</div>
                        <div className="col-span-1">Status</div>
                        <div className="col-span-1 text-right">Action</div>
                    </div>

                    <div className="divide-y divide-[var(--border)]">
                        {pendingSubmissions.length === 0 ? (
                            <div className="p-8 text-center text-[var(--foreground-muted)]">
                                All caught up! No pending submissions.
                            </div>
                        ) : (
                            pendingSubmissions.map((submission: any) => (
                                <div key={submission.id} className="grid grid-cols-4 gap-4 p-4 items-center hover:bg-[var(--card-hover)] transition-colors">
                                    <div className="col-span-1 min-w-0">
                                        <p className="font-medium text-[var(--foreground)] truncate">{submission.assignment.title}</p>
                                        <p className="text-xs text-[var(--foreground-muted)]">Due {formatRelativeTime(submission.assignment.deadline)}</p>
                                    </div>
                                    <div className="col-span-1">
                                        <p className="text-sm font-medium text-[var(--foreground)]">{submission.student.name}</p>
                                        <p className="text-xs text-[var(--foreground-muted)]">{submission.student.regNumber}</p>
                                    </div>
                                    <div className="col-span-1">
                                        <StatusBadge status={submission.status.toLowerCase() as any} />
                                    </div>
                                    <div className="col-span-1 text-right">
                                        <Link
                                            href={`/staff/grading/${submission.id}`}
                                            className="inline-flex items-center gap-1 text-sm font-medium text-[var(--primary)] hover:underline"
                                        >
                                            Grade <ArrowRight className="w-4 h-4 ml-1" />
                                        </Link>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
