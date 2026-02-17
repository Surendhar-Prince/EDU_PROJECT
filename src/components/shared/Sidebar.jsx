"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
// import { motion } from "framer-motion"
import {
    LayoutDashboard,
    FileText,
    Trophy,
    Settings,
    GraduationCap,
    ClipboardCheck,
    Users,
    AlertTriangle,
    BarChart3,
    LogOut,
} from "lucide-react"
import "@/styles/components/Sidebar.css"

const roleNavItems = {
    STUDENT: [
        { label: "Dashboard", href: "/student/dashboard", icon: <LayoutDashboard className="w-5 h-5" /> },
        { label: "Assignments", href: "/student/assignments", icon: <FileText className="w-5 h-5" /> },
        { label: "Leaderboard", href: "/student/leaderboard", icon: <Trophy className="w-5 h-5" /> },
        { label: "Settings", href: "/student/settings", icon: <Settings className="w-5 h-5" /> },
    ],
    STAFF: [
        { label: "Dashboard", href: "/staff/dashboard", icon: <LayoutDashboard className="w-5 h-5" /> },
        { label: "Create Assignment", href: "/staff/assignments/create", icon: <FileText className="w-5 h-5" /> },
        { label: "Grading Queue", href: "/staff/grading", icon: <ClipboardCheck className="w-5 h-5" /> },
        { label: "My Assignments", href: "/staff/assignments", icon: <GraduationCap className="w-5 h-5" /> },
    ],
    HOD: [
        { label: "Console", href: "/hod/console", icon: <LayoutDashboard className="w-5 h-5" /> },
        { label: "Alerts", href: "/hod/alerts", icon: <AlertTriangle className="w-5 h-5" /> },
        { label: "Reports", href: "/hod/reports", icon: <BarChart3 className="w-5 h-5" /> },
        { label: "Students", href: "/hod/students", icon: <Users className="w-5 h-5" /> },
    ],
}

export function Sidebar({ role, userName, userLevel = 1 }) {
    const pathname = usePathname()
    const navItems = roleNavItems[role] || []

    return (
        <aside className="sidebar">
            {/* Logo */}
            <div className="sidebar-logo-container">
                <div className="sidebar-logo-icon">
                    <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="sidebar-brand">Apex AAI</h1>
                    <p className="sidebar-role">{role}</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="sidebar-nav">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
                    return (
                        <Link key={item.href} href={item.href}>
                            <div
                                className={cn(
                                    "sidebar-nav-item",
                                    isActive && "sidebar-nav-item--active"
                                )}
                            >
                                {isActive && (
                                    <div className="sidebar-active-indicator" />
                                )}
                                <span className={cn(isActive && "ml-1")}>{item.icon}</span>
                                <span>{item.label}</span>
                            </div>
                        </Link>
                    )
                })}
            </nav>

            {/* User Section */}
            <div className="sidebar-footer">
                <div className="sidebar-user">
                    <div className="sidebar-user-avatar">
                        {userName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="sidebar-user-name">{userName}</p>
                        <p className="sidebar-user-level">Level {userLevel}</p>
                    </div>
                </div>
                <Link href="/api/auth/signout">
                    <button className="sidebar-logout-btn">
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                    </button>
                </Link>
            </div>
        </aside>
    )
}
