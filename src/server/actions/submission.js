"use server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { triggerAIEvaluation } from "@/lib/ai"

export async function submitWork(formData) {
    const session = await auth()
    if (!session || session.user.role !== "STUDENT") {
        return { error: "Unauthorized" }
    }

    const assignmentId = formData.get("assignmentId")
    const fileUrl = formData.get("fileUrl")
    const codeContent = formData.get("codeContent")

    if (!assignmentId || (!fileUrl && !codeContent)) {
        return { error: "Missing required fields" }
    }

    const assignment = await prisma.assignment.findUnique({
        where: { id: assignmentId },
    })

    if (!assignment) {
        return { error: "Assignment not found" }
    }

    const isLate = new Date() > new Date(assignment.deadline)

    try {
        const submission = await prisma.submission.upsert({
            where: {
                assignmentId_studentId: {
                    assignmentId,
                    studentId: session.user.id,
                },
            },
            update: {
                fileUrl,
                codeContent,
                isLate,
                status: "PENDING", // Reset status on re-submission
                submittedAt: new Date(),
            },
            create: {
                assignmentId,
                studentId: session.user.id,
                fileUrl,
                codeContent,
                isLate,
                status: "PENDING",
            },
        })

        // Trigger AI evaluation if it's a coding lab
        if (assignment.type === "LAB_CODING") {
            // Trigger AI evaluation asynchronously
            // We can just call it without awaiting if we want async behavior in server action context
            triggerAIEvaluation(submission.id).catch(console.error)
        }

        revalidatePath("/student/assignments")
        revalidatePath(`/student/submit/${assignmentId}`)

        return { success: true }
    } catch (error) {
        console.error("Submission error:", error)
        return { error: "Failed to submit work" }
    }
}
