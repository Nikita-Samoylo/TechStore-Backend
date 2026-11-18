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
  connectionLimit: 15,       // Увеличили с 5 до 15
  connectTimeout: 10000,     // Таймаут подключения 10 сек
  acquireTimeout: 10000,
  idleTimeout: 60000,
  ...(isTiDB
    ? { ssl: { rejectUnauthorized: true } }
    : { allowPublicKeyRetrieval: true }),
});

const prisma = new PrismaClient({ adapter });

export default prisma;