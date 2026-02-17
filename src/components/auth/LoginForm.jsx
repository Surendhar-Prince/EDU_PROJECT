"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
// import { motion } from "framer-motion"
import { GraduationCap, Mail, Lock, ArrowRight, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import "@/styles/components/LoginForm.css"

export function LoginForm() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const callbackUrl = searchParams.get("callbackUrl") || "/"

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsLoading(true)
        setError("")

        try {
            const result = await signIn("credentials", {
                email,
                password,
                redirect: false,
            })

            if (result?.error) {
                setError("Invalid email or password")
                setIsLoading(false)
                return
            }

            router.push(callbackUrl)
            router.refresh()
        } catch {
            setError("An error occurred. Please try again.")
            setIsLoading(false)
        }
    }

    return (
        <div className="login-form-container">
            {/* Logo Section */}
            <div className="login-header">
                <div className="login-logo-container">
                    <GraduationCap className="w-8 h-8 text-white" />
                </div>
                <h1 className="login-title">Apex Academic Intelligence</h1>
                <p className="login-subtitle">Sign in to your account</p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="login-card">
                {error && (
                    <div className="login-error-alert">
                        <AlertCircle className="w-4 h-4" />
                        {error}
                    </div>
                )}

                <div className="form-group">
                    <label htmlFor="email" className="form-label">
                        Email
                    </label>
                    <div className="input-wrapper">
                        <Mail className="input-icon" />
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@college.edu"
                            required
                            className="form-input"
                        />
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="password" className="form-label">
                        Password
                    </label>
                    <div className="input-wrapper">
                        <Lock className="input-icon" />
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                            className="form-input"
                        />
                    </div>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? (
                        <span className="login-btn-content">
                            <div className="spinner" />
                            Signing in...
                        </span>
                    ) : (
                        <span className="login-btn-content">
                            Sign In
                            <ArrowRight className="w-4 h-4" />
                        </span>
                    )}
                </Button>
            </form>

            {/* Demo Accounts */}
            <div className="demo-accounts">
                <p className="demo-header">Demo Accounts:</p>
                <div className="demo-list">
                    <button
                        type="button"
                        onClick={() => { setEmail("raj@college.edu"); setPassword("student123"); }}
                        className="demo-btn"
                    >
                        <span className="role-tag role-student">Student:</span> raj@college.edu / student123
                    </button>
                    <button
                        type="button"
                        onClick={() => { setEmail("dr.sharma@college.edu"); setPassword("staff123"); }}
                        className="demo-btn"
                    >
                        <span className="role-tag role-staff">Staff:</span> dr.sharma@college.edu / staff123
                    </button>
                    <button
                        type="button"
                        onClick={() => { setEmail("admin@college.edu"); setPassword("admin123"); }}
                        className="demo-btn"
                    >
                        <span className="role-tag role-hod">HOD:</span> admin@college.edu / admin123
                    </button>
                </div>
            </div>
        </div>
    )
}
