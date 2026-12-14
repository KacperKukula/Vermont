import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client.js';

const DATABASE_HOST = process.env.DATABASE_HOST;
const DATABASE_LOGIN = process.env.DATABASE_LOGIN;
const DATABASE_PASSWORD = process.env.DATABASE_PASSWORD;
const DATABASE_NAME = process.env.DATABASE_NAME;

if(!DATABASE_HOST || !DATABASE_LOGIN || !DATABASE_PASSWORD || !DATABASE_NAME)
  throw new Error("Missing required database environment variables");

export const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: `postgresql://${DATABASE_LOGIN}:${DATABASE_PASSWORD}@${DATABASE_HOST}/${DATABASE_NAME}`
  })
});
