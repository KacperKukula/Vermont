import { defineConfig, env } from 'prisma/config';

const DATABASE_HOST = env("DATABASE_HOST");
const DATABASE_LOGIN = env("DATABASE_LOGIN");
const DATABASE_PASSWORD = env("DATABASE_PASSWORD");
const DATABASE_NAME = env("DATABASE_NAME");

if(!DATABASE_HOST || !DATABASE_LOGIN || !DATABASE_PASSWORD || !DATABASE_NAME)
  throw new Error("Missing required database environment variables");

export default defineConfig({
  schema: "prisma",
  datasource: { url: `postgresql://${DATABASE_LOGIN}:${DATABASE_PASSWORD}@${DATABASE_HOST}/${DATABASE_NAME}` }
});
