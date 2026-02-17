import Redis from 'ioredis'

const globalForRedis = globalThis

const getRedisClient = () => {
    const url = process.env.REDIS_URL || 'redis://localhost:6379'
    return new Redis(url, {
        maxRetriesPerRequest: 3,
        lazyConnect: true, // Don't connect until first command
    })
}

export const redis = globalForRedis.redis || getRedisClient()

if (process.env.NODE_ENV !== 'production') globalForRedis.redis = redis

// Leaderboard keys
export const LEADERBOARD_KEYS = {
    DAILY_LAB: 'leaderboard:daily:lab',
    WEEKLY_PLACEMENT: 'leaderboard:weekly:placement',
    MONTHLY_OVERALL: 'leaderboard:monthly:overall',
    ALL_TIME: 'leaderboard:all_time',
}

// Leaderboard operations
export async function updateLeaderboard(key, userId, score) {
    await redis.zadd(key, score.toString(), userId)
}

export async function getLeaderboard(key, start = 0, end = 9) {
    const results = await redis.zrevrange(key, start, end, 'WITHSCORES')
    const leaderboard = []

    for (let i = 0; i < results.length; i += 2) {
        leaderboard.push({
            userId: results[i],
            score: parseFloat(results[i + 1]),
            rank: start + (i / 2) + 1,
        })
    }

    return leaderboard
}

export async function getUserRank(key, userId) {
    const rank = await redis.zrevrank(key, userId)
    return rank !== null ? rank + 1 : null
}

export async function getUserScore(key, userId) {
    const score = await redis.zscore(key, userId)
    return score !== null ? parseFloat(score) : null
}

export default redis
