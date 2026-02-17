import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { notFound, redirect } from "next/navigation"
import { GradingInterface } from "@/components/grading/GradingInterface"

interface PageProps {
    params: { id: string }
}

export default async function GradingPage({ params }: PageProps) {
    const session = await auth()
    if (!session || !["STAFF", "HOD"].includes(session.user.role)) redirect("/login")

    const id = params.id

    const submission = await prisma.submission.findUnique({
        where: { id },
        include: {
            assignment: true,
            student: {
                select: { id: true, name: true, regNumber: true }
            },
            evaluation: true
        }
    })

    if (!submission) notFound()

    return (
        <div className="h-[calc(100vh-64px)] overflow-hidden">
            <GradingInterface
                submission={submission}
                assignment={submission.assignment}
                student={submission.student}
            />
        </div>
    )
}
