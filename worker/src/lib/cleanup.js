export async function cleanupExpiredRecords(db) {
    const now = new Date().toISOString();

    const [sessionsResult, rateLimitsResult] = await db.batch([
        db.prepare(`
            DELETE FROM session
            WHERE expire <= ?
        `).bind(now),

        db.prepare(`
            DELETE FROM rate_limits
            WHERE expires_at <= ?
        `).bind(now),
    ]);

    return {
        deletedSessions: sessionsResult.meta.changes,
        deletedRateLimits: rateLimitsResult.meta.changes,
    };
}