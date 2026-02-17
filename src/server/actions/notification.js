"use server"

import { prisma } from "@/lib/prisma"

export async function notifyUser(userId, type, title, message, link) {
    try {
        await prisma.notification.create({
            data: {
                userId,
                type,
                title,
                message,
                link,
            },
        })

        // In a real WebSocket setup, we would emit an event here
        // eventBus.emit(`user:${userId}`, { type, title, message })

    } catch (error) {
        console.error("Failed to create notification:", error)
    }
}

export async function markAsRead(notificationId) {
    await prisma.notification.update({
        where: { id: notificationId },
        data: { isRead: true }
    })
}

export async function markAllAsRead() {
    // Dynamic import to avoid build-time issues if auth has complexity
    const { auth } = await import("@/lib/auth")
    const session = await auth()

    if (!session?.user?.id) return

    await prisma.notification.updateMany({
        where: { userId: session.user.id, isRead: false },
        data: { isRead: true }
    })
}
