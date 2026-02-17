"use client"

import { useState, useTransition } from "react"
import { CodeEditor } from "@/components/submission/CodeEditor"
import { Button } from "@/components/ui/button"
import { submitEvaluation } from "@/server/actions/evaluation"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { FileText, Save, Download } from "lucide-react"
import { useRouter } from "next/navigation"

interface GradingInterfaceProps {
    submission: any
    assignment: any
    student: any
}

export function GradingInterface({ submission, assignment, student }: GradingInterfaceProps) {
    const router = useRouter()
    const [rubricScores, setRubricScores] = useState<Record<string, number>>(
        submission.evaluation?.rubricScores || {}
    )
    const [feedback, setFeedback] = useState(submission.evaluation?.feedbackText || "")
    const [isPending, startTransition] = useTransition()

    const handleScoreChange = (criteria: string, value: number) => {
        setRubricScores(prev => ({ ...prev, [criteria]: value }))
    }

    const currentTotal = Object.values(rubricScores).reduce((a, b) => a + b, 0)
    const rubricItems = assignment.rubric as any[]

    const handleSubmit = () => {
        startTransition(async () => {
            const result = await submitEvaluation(submission.id, rubricScores, feedback)
            if (result.success) {
                router.push("/staff/grading") // Back to queue
                router.refresh()
            } else {
                alert("Failed to save grade")
            }
        })
    }

    return (
        <div className="flex h-full">
            {/* Left Panel: Viewer */}
            <div className="w-2/3 border-r border-[var(--border)] flex flex-col bg-[#1e1e1e]">
                <div className="h-12 border-b border-[var(--border)] px-4 flex items-center justify-between bg-[var(--background)]">
                    <span className="font-semibold text-sm">Submission Viewer</span>
                    {submission.fileUrl && (
                        <a href={submission.fileUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-xs text-[var(--primary)] hover:underline">
                            <Download className="w-3 h-3" /> Download File
                        </a>
                    )}
                </div>

                <div className="flex-1 overflow-auto p-4">
                    {submission.codeContent ? (
                        <CodeEditor initialValue={submission.codeContent} readOnly />
                    ) : submission.fileUrl ? (
                        <div className="flex flex-col items-center justify-center h-full text-[var(--foreground-muted)]">
                            <FileText className="w-16 h-16 mb-4 opacity-50" />
                            <p>File submission: {submission.fileUrl.split('/').pop()}</p>
                            {/* Could add PDF viewer here */}
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-full text-[var(--foreground-muted)]">
                            No content to display
                        </div>
                    )}
                </div>
            </div>

            {/* Right Panel: Grading Controls */}
            <div className="w-1/3 flex flex-col bg-[var(--background)]">
                <div className="h-16 border-b border-[var(--border)] px-6 flex items-center justify-between">
                    <div>
                        <h2 className="font-semibold">{student.name}</h2>
                        <p className="text-xs text-[var(--foreground-muted)]">{student.regNumber}</p>
                    </div>
                    <div className="text-right">
                        <div className="text-xl font-bold text-[var(--success)]">{currentTotal} <span className="text-sm text-[var(--foreground-muted)] font-normal">/ 100</span></div>
                        <StatusBadge status={submission.status.toLowerCase()} />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    <div className="space-y-4">
                        <h3 className="font-medium text-[var(--foreground)]">Rubric</h3>
                        {rubricItems.map((item, i) => (
                            <div key={i} className="space-y-2 p-3 rounded-lg bg-[var(--card)] border border-[var(--border)]">
                                <div className="flex justify-between text-sm">
                                    <span>{item.criteria}</span>
                                    <span className="text-[var(--foreground-muted)]">Max: {item.maxScore || item.weight}</span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max={item.maxScore || item.weight}
                                    value={rubricScores[item.criteria] || 0}
                                    onChange={(e) => handleScoreChange(item.criteria, parseInt(e.target.value))}
                                    className="w-full h-2 bg-[var(--border)] rounded-lg appearance-none cursor-pointer accent-[var(--primary)]"
                                />
                                <div className="text-right text-sm font-medium text-[var(--primary)]">
                                    {rubricScores[item.criteria] || 0} pts
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="space-y-2">
                        <h3 className="font-medium text-[var(--foreground)]">Feedback</h3>
                        <textarea
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            className="w-full h-32 p-3 rounded-lg bg-[var(--input)] border border-[var(--border)] resize-none"
                            placeholder="Enter feedback for the student..."
                        />
                    </div>
                </div>

                <div className="p-4 border-t border-[var(--border)]">
                    <Button onClick={handleSubmit} disabled={isPending} className="w-full gap-2">
                        <Save className="w-4 h-4" />
                        {isPending ? "Saving..." : "Submit Grade"}
                    </Button>
                </div>
            </div>
        </div>
    )
}
