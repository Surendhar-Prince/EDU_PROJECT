"use server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { awardXP } from "@/lib/gamification" // Changed to static import as we are in JS now and it's cleaner

// rubricScores is a JSON object like { "Logic": 10, "Style": 8 }
export async function submitEvaluation(
    submissionId,
    rubricScores,
    feedbackText
) {
    const session = await auth()

    // Only Staff or HOD can grade
    if (!session || !["STAFF", "HOD"].includes(session.user.role)) {
        return { error: "Unauthorized" }
    }

    try {
        const submission = await prisma.submission.findUnique({
            where: { id: submissionId },
            include: { assignment: true },
        })

        if (!submission) {
            return { error: "Submission not found" }
        }

        // Calculate manual score
        // Assumes rubricScores values are points earned
        // Total Manual Score = sum of points
        const manualScore = Object.values(rubricScores).reduce((a, b) => a + b, 0)

        // Final Score Calculation (Phase 7.1)
        // Simplification: Final Score = Manual Score + (AI Score || 0)
        // Actually, rubric should define max score.
        // Let's just sum them up for now.

        const finalScore = (submission.aiScore || 0) + manualScore

        // Create Evaluation record
        await prisma.evaluation.create({
            data: {
                submissionId,
                evaluatorId: session.user.id,
                rubricScores,
                feedbackText,
            },
        })

        // Update Submission
        await prisma.submission.update({
            where: { id: submissionId },
            data: {
                status: "GRADED",
                manualScore,
                finalScore,
            },
        })

        // Award XP (capped at 500)
        const xpAmount = Math.round((finalScore || 0) * 5)
        await awardXP(submission.studentId, xpAmount, "EVALUATION")

        // Trigger Notification (Phase B9) - Placeholder
        // notifyUser(submission.studentId, "GRADE_READY", "Your submission has been graded")

        // Update Leaderboard (Phase B8) - Placeholder
        // updateLeaderboard(...)

        revalidatePath("/staff/grading")
        revalidatePath("/student/dashboard") // So student sees scores

        return { success: true }
    } catch (error) {
        console.error("Evaluation error:", error)
        return { error: "Failed to submit evaluation" }
    }
}
