import { prisma } from "@/lib/prisma"
import { cache } from "react"
import { auth } from "@/lib/auth"

export const getAssignmentsForBatch = cache(async (batch) => {
    const session = await auth()
    if (!session) return []

    return await prisma.assignment.findMany({
        where: { batch },
        orderBy: { deadline: "asc" },
        include: {
            createdBy: {
                select: { name: true },
            },
            submissions: {
                where: { studentId: session.user.id },
                select: { status: true, finalScore: true },
            },
        },
    })
})

export const getCreatedAssignments = cache(async () => {
    const session = await auth()
    if (!session || !["STAFF", "HOD"].includes(session.user.role)) return []

    return await prisma.assignment.findMany({
        where: { createdById: session.user.id },
        orderBy: { createdAt: "desc" },
        include: {
            _count: {
                select: { submissions: true },
            },
        },
    })
})

export const getAssignmentById = cache(async (id) => {
    const session = await auth()
    if (!session) return null

    const assignment = await prisma.assignment.findUnique({
        where: { id },
        include: {
            createdBy: { select: { name: true } },
        },
    })

    // Students can only see their own batch's assignments
    if (session.user.role === "STUDENT" && assignment?.batch !== session.user.batch) {
        return null
    }

    return assignment
})
