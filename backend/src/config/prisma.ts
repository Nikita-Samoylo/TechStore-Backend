import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is not set');
}

const url = new URL(connectionString);
const isTiDB = url.hostname.includes('tidbcloud.com');

const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: Number(url.port) || 4000,
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.replace(/^\//, ''),
  connectionLimit: 5,
  ...(isTiDB
    ? { ssl: { rejectUnauthorized: true } }
    : { allowPublicKeyRetrieval: true }),
});

const prisma = new PrismaClient({ adapter });

export default prisma;