"use client"

import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { assignmentFormSchema, type AssignmentFormValues } from "@/lib/schemas/assignment"
import { createAssignment } from "@/server/actions/assignment"
import { Button } from "@/components/ui/button"
import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { Plus, Trash2, Calendar, Save, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

export function CreateAssignmentForm() {
    const router = useRouter()
    const [isPending, startTransition] = useTransition()

    const form = useForm<AssignmentFormValues>({
        resolver: zodResolver(assignmentFormSchema) as any,
        defaultValues: {
            type: "LAB_CODING",
            batch: "CS_A",
            maxFileSize: 10485760,
            allowedFileTypes: ["py"],
            rubric: [{ criteria: "Correctness", weight: 100, maxScore: 100 }],
            deadline: new Date(Date.now() + 86400000).toISOString().slice(0, 16), // Tomorrow
        },
    })

    const { fields: rubricFields, append: appendRubric, remove: removeRubric } = useFieldArray({
        control: form.control,
        name: "rubric",
    })

    // We would also need test cases field array if type is LAB_CODING

    async function onSubmit(data: AssignmentFormValues) {
        const formData = new FormData()
        // Append all fields manually because we are using server actions with formData
        // In a real app we might use a JSON API or a smarter serialization
        Object.entries(data).forEach(([key, value]) => {
            if (typeof value === "object" && key !== "deadline") {
                formData.append(key, JSON.stringify(value))
            } else {
                formData.append(key, String(value))
            }
        })

        startTransition(async () => {
            const result = await createAssignment(undefined, formData)
            if (result.success) {
                router.push("/staff/assignments")
            } else {
                // Handle error
                console.error(result.error)
            }
        })
    }

    const assignmentType = form.watch("type")

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-4xl mx-auto">
            <div className="space-y-4">
                <h2 className="text-xl font-semibold text-[var(--foreground)]">Basic Details</h2>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Title</label>
                        <input
                            {...form.register("title")}
                            className="w-full px-3 py-2 rounded-lg bg-[var(--input)] border border-[var(--border)]"
                            placeholder="e.g. Binary Search Lab"
                        />
                        {form.formState.errors.title && (
                            <p className="text-xs text-[var(--destructive)]">{form.formState.errors.title.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Batch</label>
                        <select
                            {...form.register("batch")}
                            className="w-full px-3 py-2 rounded-lg bg-[var(--input)] border border-[var(--border)]"
                        >
                            <option value="CS_A">CS_A</option>
                            <option value="CS_B">CS_B</option>
                        </select>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium">Description</label>
                    <textarea
                        {...form.register("description")}
                        className="w-full h-32 px-3 py-2 rounded-lg bg-[var(--input)] border border-[var(--border)]"
                        placeholder="Detailed instructions..."
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Assignment Type</label>
                        <select
                            {...form.register("type")}
                            className="w-full px-3 py-2 rounded-lg bg-[var(--input)] border border-[var(--border)]"
                        >
                            <option value="LAB_CODING">Coding Lab</option>
                            <option value="THEORY_WRITTEN">Theory / Written</option>
                            <option value="PROJECT_BUILD">Project</option>
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Deadline</label>
                        <input
                            type="datetime-local"
                            {...form.register("deadline")}
                            className="w-full px-3 py-2 rounded-lg bg-[var(--input)] border border-[var(--border)]"
                        />
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-[var(--foreground)]">Rubric</h2>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => appendRubric({ criteria: "", weight: 0, maxScore: 10 })}
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Criteria
                    </Button>
                </div>

                <div className="space-y-3">
                    {rubricFields.map((field, index) => (
                        <div key={field.id} className="flex items-start gap-3 p-3 rounded-lg border border-[var(--border)] bg-[var(--card)]">
                            <div className="flex-1 space-y-2">
                                <input
                                    {...form.register(`rubric.${index}.criteria`)}
                                    placeholder="Criteria Name"
                                    className="w-full px-2 py-1 bg-transparent border-b border-[var(--border)] focus:border-[var(--primary)] outline-none"
                                />
                            </div>
                            <div className="w-24">
                                <input
                                    type="number"
                                    {...form.register(`rubric.${index}.weight`, { valueAsNumber: true })}
                                    placeholder="Weight %"
                                    className="w-full px-2 py-1 bg-transparent border-b border-[var(--border)] text-right"
                                />
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => removeRubric(index)}
                                className="text-[var(--destructive)]"
                            >
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex justify-end pt-4">
                <Button type="submit" disabled={isPending} className="w-32">
                    {isPending ? "Creating..." : "Create Assignment"}
                </Button>
            </div>
        </form>
    )
}
