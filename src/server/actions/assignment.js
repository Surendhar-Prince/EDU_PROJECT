"use server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { assignmentFormSchema } from "@/lib/schemas/assignment"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

export async function createAssignment(prevState, formData) {
    const session = await auth()

    if (!session || !["STAFF", "HOD"].includes(session.user.role)) {
        return { error: "Unauthorized: Only Staff or HOD can create assignments" }
    }

    // Parse JSON fields from formData
    const rawData = {
        title: formData.get("title"),
        description: formData.get("description"),
        type: formData.get("type"),
        batch: formData.get("batch"),
        deadline: formData.get("deadline"),
        allowedFileTypes: JSON.parse(formData.get("allowedFileTypes")),
        maxFileSize: Number(formData.get("maxFileSize")),
        rubric: JSON.parse(formData.get("rubric")),
        testCases: formData.get("testCases") ? JSON.parse(formData.get("testCases")) : undefined,
        modelAnswer: formData.get("modelAnswer") || undefined,
    }

    const validatedFields = assignmentFormSchema.safeParse(rawData)

    if (!validatedFields.success) {
        return {
            error: "Validation failed",
            fieldErrors: validatedFields.error.flatten().fieldErrors,
        }
    }

    const { data } = validatedFields

    try {
        await prisma.assignment.create({
            data: {
                ...data,
                deadline: new Date(data.deadline),
                createdById: session.user.id,
            },
        })
    } catch (error) {
        console.error("Failed to create assignment:", error)
        return { error: "Failed to create assignment. Please try again." }
    }

    revalidatePath("/staff/assignments")
    revalidatePath("/student/assignments")
    return { success: true }
}
