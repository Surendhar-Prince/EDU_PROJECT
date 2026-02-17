import { CreateAssignmentForm } from "@/components/assignments/CreateAssignmentForm"
import { TopBar } from "@/components/shared/TopBar"

export default function CreateAssignmentPage() {
    return (
        <div className="min-h-screen pb-10">
            <TopBar title="Create Assignment" subtitle="Design a new task for your students" />
            <div className="p-6">
                <CreateAssignmentForm />
            </div>
        </div>
    )
}
