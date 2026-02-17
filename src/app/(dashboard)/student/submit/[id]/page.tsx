import { auth } from "@/lib/auth"
import { getAssignmentById } from "@/server/data/assignment"
import { notFound, redirect } from "next/navigation"
import { SubmissionInterface } from "@/components/submission/SubmissionInterface"
import { prisma } from "@/lib/prisma"

interface PageProps {
    params: { id: string }
}

export default async function SubmitPage({ params }: PageProps) {
    // Awaiting params is required in Next.js 15+ but let's check version.
    // We are on Next 14+ presumably, but "await params" pattern becomes standard soon.
    // For safety with latest Next.js versions, we await it if it's a promise, but strictly
    // in Next 14 it's an object. However, let's treat it as synchronous if we are on 14.
    // The user prompt said Next.js 14+.

    const id = params.id
    const session = await auth()

    if (!session) redirect("/login")

    const assignment = await getAssignmentById(id)

    if (!assignment) {
        notFound()
    }

    // Check existing submission
    const submission = await prisma.submission.findUnique({
        where: { assignmentId_studentId: { assignmentId: id, studentId: session.user.id } },
    })

    return (
        <div className="h-[calc(100vh-64px)] overflow-hidden flex flex-col">
            <SubmissionInterface
                assignment={assignment}
                initialSubmission={submission}
                userId={session.user.id}
            />
        </div>
    )
}
