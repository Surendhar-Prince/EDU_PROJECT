import { prisma } from "@/lib/prisma"
import { redis, updateLeaderboard, LEADERBOARD_KEYS } from "@/lib/redis"

const XP_PER_LEVEL = 1000

export async function awardXP(userId, amount, source) {
    try {
        // 1. Update User in DB
        const user = await prisma.user.update({
            where: { id: userId },
            data: { xp: { increment: amount } },
        })

        // 2. Check Level Up
        const newLevel = Math.floor(user.xp / XP_PER_LEVEL) + 1
        if (newLevel > user.level) {
            await prisma.user.update({
                where: { id: userId },
                data: { level: newLevel },
            })
            // Could trigger notification here
        }

        // 3. Update Redis Leaderboards
        // Monthly
        const monthlyKey = `${LEADERBOARD_KEYS.MONTHLY_OVERALL}:${new Date().toISOString().slice(0, 7)}`
        await redis.zincrby(monthlyKey, amount, userId)

        // All Time
        await updateLeaderboard(LEADERBOARD_KEYS.ALL_TIME, userId, user.xp)

        return { newXP: user.xp, newLevel }
    } catch (error) {
        console.error("Failed to award XP:", error)
        return null
    }
}
