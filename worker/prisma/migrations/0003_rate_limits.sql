CREATE TABLE "rate_limits" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "count" INTEGER NOT NULL DEFAULT 0,
    "expires_at" DATETIME NOT NULL
);

CREATE INDEX "rate_limits_expires_at_idx"
ON "rate_limits"("expires_at");