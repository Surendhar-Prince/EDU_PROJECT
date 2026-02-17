"use client"

import { Search, Command } from "lucide-react"
import { motion } from "framer-motion"
import { NotificationBell } from "./NotificationBell"
import "@/styles/components/TopBar.css"

export function TopBar({ title, subtitle }) {
    return (
        <header className="topbar">
            {/* Left - Page Title */}
            <div className="topbar__left">
                <h1 className="topbar__title">{title}</h1>
                {subtitle && (
                    <p className="topbar__subtitle">{subtitle}</p>
                )}
            </div>

            {/* Right - Search & Notifications */}
            <div className="topbar__right">
                {/* Command K Search */}
                <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    transition={{ duration: 0.15 }}
                    className="topbar__search-btn"
                >
                    <Search className="w-4 h-4" />
                    <span className="text-sm">Search...</span>
                    <div className="topbar__shortcut">
                        <kbd className="topbar__kbd">
                            <Command className="w-3 h-3 inline" />
                        </kbd>
                        <kbd className="topbar__kbd">K</kbd>
                    </div>
                </motion.button>

                {/* Notification Bell */}
                <NotificationBell />
            </div>
        </header>
    )
}
