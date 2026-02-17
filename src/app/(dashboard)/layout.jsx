import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Sidebar } from "@/components/shared/Sidebar"

export default async function DashboardLayout({
    children,
}) {
    const session = await auth()

    if (!session?.user) {
        redirect("/login")
    }

    return (
        <div className="min-h-screen bg-[var(--background)]">
            <Sidebar
                role={session.user.role}
                userName={session.user.name}
                userLevel={session.user.level}
            />
            <main className="pl-64">
                {children}
            </main>
        </div>
    )
}
