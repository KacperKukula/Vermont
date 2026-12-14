-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "vermont";

-- CreateTable
CREATE TABLE "vermont"."assets" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "original_filename" TEXT NOT NULL,
    "object_key" TEXT NOT NULL,
    "size_bytes" BIGINT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vermont"."sessions" (
    "token_hash" TEXT NOT NULL,
    "user_id" UUID NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("token_hash")
);

-- CreateTable
CREATE TABLE "vermont"."users" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "assets_object_key_key" ON "vermont"."assets"("object_key");

-- CreateIndex
CREATE INDEX "assets_user_idx" ON "vermont"."assets"("user_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "sessions_expiry_idx" ON "vermont"."sessions"("expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "vermont"."users"("email");

-- AddForeignKey
ALTER TABLE "vermont"."assets" ADD CONSTRAINT "assets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "vermont"."users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "vermont"."sessions" ADD CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "vermont"."users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
