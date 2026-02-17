"use client"

import { useState, useEffect } from "react"
import { Bell, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
// import { motion } from "framer-motion"
import { markAsRead, markAllAsRead } from "@/server/actions/notification"
import Link from "next/link"
import "@/styles/components/NotificationBell.css"

// Using a simple poller for now. In prod, use SWR or React Query.
export function NotificationBell() {
    const [notifications, setNotifications] = useState([])
    const [unreadCount, setUnreadCount] = useState(0)
    const [isOpen, setIsOpen] = useState(false)

    const fetchNotifications = async () => {
        try {
            const res = await fetch("/api/notifications")
            if (res.ok) {
                const data = await res.json()
                setNotifications(data)
                setUnreadCount(data.filter((n) => !n.isRead).length)
            }
        } catch (e) {
            console.error(e)
        }
    }

    useEffect(() => {
        fetchNotifications()
        const interval = setInterval(fetchNotifications, 30000) // Poll every 30s
        return () => clearInterval(interval)
    }, [])

    const handleMarkRead = async (id) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
        setUnreadCount(prev => Math.max(0, prev - 1))
        await markAsRead(id)
    }

    const handleMarkAllRead = async () => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
        setUnreadCount(0)
        await markAllAsRead()
    }

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <div className="relative inline-block">
                    {/* Replaced Button with simple div/button wrapper or keep Button if it supports className */}
                    <Button variant="ghost" size="icon" className="notification-popover-trigger">
                        <Bell className="w-5 h-5" />
                        {unreadCount > 0 && (
                            <span className="notification-badge animate-pulse" />
                        )}
                    </Button>
                </div>
            </PopoverTrigger>
            <PopoverContent className="notification-content" align="end">
                <div className="notification-header">
                    <h4 className="notification-title">Notifications</h4>
                    {unreadCount > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleMarkAllRead}
                            className="notification-mark-read-btn"
                        >
                            Mark all read
                        </Button>
                    )}
                </div>
                <div className="notification-list">
                    {notifications.length === 0 ? (
                        <div className="notification-empty">
                            No new notifications
                        </div>
                    ) : (
                        <div>
                            {notifications.map((n) => (
                                <div
                                    key={n.id}
                                    className={cn(
                                        "notification-item",
                                        !n.isRead && "notification-item--unread"
                                    )}
                                >
                                    <div className="notification-item__content">
                                        <div className="notification-item__details">
                                            <p className="notification-item__title">{n.title}</p>
                                            <p className="notification-item__message">{n.message}</p>
                                            {n.link && (
                                                <Link
                                                    href={n.link}
                                                    onClick={() => setIsOpen(false)}
                                                    className="notification-item__link"
                                                >
                                                    View details
                                                </Link>
                                            )}
                                        </div>
                                        {!n.isRead && (
                                            <button
                                                onClick={() => handleMarkRead(n.id)}
                                                className="notification-item__check-btn"
                                                title="Mark as read"
                                            >
                                                <Check className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    )
}
