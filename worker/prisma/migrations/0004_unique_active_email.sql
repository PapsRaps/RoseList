CREATE UNIQUE INDEX "users_active_email_unique"
ON "users" ("email")
WHERE "deleted" = false;