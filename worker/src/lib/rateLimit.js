const WINDOW_MS = 15 * 60 * 1000;

export async function incrementRateLimit(db, key) {
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + WINDOW_MS
  ).toISOString();

  return db.prepare(`
    INSERT INTO rate_limits (key, count, expires_at)
    VALUES (?, 1, ?)
    ON CONFLICT(key) DO UPDATE SET
      count = CASE
        WHEN rate_limits.expires_at <= ? THEN 1
        ELSE rate_limits.count + 1
      END,
      expires_at = CASE
        WHEN rate_limits.expires_at <= ? THEN excluded.expires_at
        ELSE rate_limits.expires_at
      END
    RETURNING count, expires_at
  `).bind(
    key,
    expiresAt,
    now.toISOString(),
    now.toISOString()
  ).first();
}

export async function decrementRateLimit(db, key, expiresAt) {
  return db.prepare(`
    UPDATE rate_limits
    SET count = MAX(count - 1, 0)
    WHERE key = ?
      AND expires_at = ?
      AND expires_at > ?
    RETURNING count, expires_at
  `).bind(
    key,
    expiresAt,
    new Date().toISOString()
  ).first();
}