CREATE TABLE "mobile_sessions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "revoked_at" TIMESTAMP(3),
    CONSTRAINT "mobile_sessions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "mobile_refresh_tokens" (
    "hash" TEXT NOT NULL,
    "session_id" UUID NOT NULL REFERENCES "mobile_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "used_at" TIMESTAMP(3),
    CONSTRAINT "mobile_refresh_tokens_pkey" PRIMARY KEY ("hash")
);

CREATE INDEX "mobile_sessions_user_id_idx" ON "mobile_sessions"("user_id");
CREATE INDEX "mobile_sessions_expires_at_idx" ON "mobile_sessions"("expires_at");
CREATE INDEX "mobile_refresh_tokens_session_id_idx" ON "mobile_refresh_tokens"("session_id");
