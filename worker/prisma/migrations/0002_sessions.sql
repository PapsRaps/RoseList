CREATE TABLE "session" (
    "sid" TEXT NOT NULL PRIMARY KEY,
    "sess" TEXT NOT NULL,
    "expire" DATETIME NOT NULL
);

CREATE INDEX "session_expire_idx" ON "session"("expire");