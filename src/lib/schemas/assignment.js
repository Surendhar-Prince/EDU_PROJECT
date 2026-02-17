import { z } from "zod"
import { AssignmentType } from "@prisma/client"

export const rubricItemSchema = z.object({
    criteria: z.string().min(1, "Criteria is required"),
    weight: z.number().min(1).max(100),
    maxScore: z.number().min(1).max(100),
})

export const testCaseSchema = z.object({
    input: z.string(),
    output: z.string(),
    points: z.number().min(0),
    isHidden: z.boolean().default(false).optional(),
})

export const assignmentFormSchema = z.object({
    title: z.string().min(5, "Title must be at least 5 characters"),
    description: z.string().min(10, "Description must be at least 10 characters"),
    type: z.nativeEnum(AssignmentType),
    batch: z.string().min(1, "Batch is required"),
    deadline: z.string().refine((val) => new Date(val) > new Date(), {
        message: "Deadline must be in the future",
    }),
    allowedFileTypes: z.array(z.string()).min(1, "At least one file type is required"),
    maxFileSize: z.coerce.number().min(1024).default(10485760), // 10MB default
    rubric: z.array(rubricItemSchema).refine(
        (items) => {
            const totalWeight = items.reduce((sum, item) => sum + item.weight, 0)
            return Math.abs(totalWeight - 100) < 0.1
        },
        { message: "Rubric weights must sum to 100%" }
    ),
    testCases: z.array(testCaseSchema).optional(),
    modelAnswer: z.string().optional(),
})
