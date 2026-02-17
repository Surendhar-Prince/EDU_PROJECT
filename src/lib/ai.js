import { prisma } from "@/lib/prisma"

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000"

export async function triggerAIEvaluation(submissionId) {
    try {
        const submission = await prisma.submission.findUnique({
            where: { id: submissionId },
            include: { assignment: true },
        })

        if (!submission || !submission.codeContent) {
            console.error("Submission not found or missing code")
            return
        }

        const testCases = submission.assignment.testCases || []

        // Call AI Service
        const response = await fetch(`${AI_SERVICE_URL}/evaluate`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                submissionId: submission.id,
                code: submission.codeContent,
                language: "python", // Hardcoded for now, can be dynamic
                testCases: testCases.map(tc => ({
                    input: tc.input,
                    output: tc.output,
                    points: tc.points,
                    isHidden: tc.isHidden
                })),
            }),
        })

        if (!response.ok) {
            throw new Error(`AI Service failed: ${response.statusText}`)
        }

        const result = await response.json()

        // Update Submission with Results
        await prisma.submission.update({
            where: { id: submissionId },
            data: {
                aiScore: result.score,
                feedback: result.feedback,
                status: "EVALUATING",
            },
        })

        console.log(`Evaluated submission ${submissionId}: Score ${result.score}`)

    } catch (error) {
        console.error("AI Evaluation Trigger Failed:", error)
        // Don't throw, just log. Evaluation can be retried.
    }
}
