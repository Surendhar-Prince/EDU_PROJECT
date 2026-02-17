import { Suspense } from "react"
import { LoginForm } from "@/components/auth/LoginForm"

function LoginFormFallback() {
    return (
        <div className="w-full max-w-md">
            <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl bg-[var(--card)] mx-auto mb-4 skeleton" />
                <div className="h-8 w-64 mx-auto skeleton mb-2" />
                <div className="h-5 w-40 mx-auto skeleton" />
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 space-y-6">
                <div className="space-y-4">
                    <div>
                        <div className="h-5 w-12 skeleton mb-2" />
                        <div className="h-12 w-full skeleton rounded-lg" />
                    </div>
                    <div>
                        <div className="h-5 w-16 skeleton mb-2" />
                        <div className="h-12 w-full skeleton rounded-lg" />
                    </div>
                </div>
                <div className="h-10 w-full skeleton rounded-lg" />
            </div>
        </div>
    )
}

export default function LoginPage() {
    return (
        <div className="min-h-screen bg-[var(--background)] flex items-center justify-center p-4">
            {/* Background gradient */}
            <div className="fixed inset-0 bg-gradient-to-br from-[var(--primary)]/10 via-transparent to-[var(--success)]/5 pointer-events-none" />

            <Suspense fallback={<LoginFormFallback />}>
                <LoginForm />
            </Suspense>
        </div>
    )
}
