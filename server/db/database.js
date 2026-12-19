import 'dotenv/config';
import pg from 'pg';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { Pool } = pg;
const configuredConnectionString = process.env.DATABASE_URL;

if (!configuredConnectionString) {
  throw new Error('DATABASE_URL is required. Add your Supabase PostgreSQL connection string to .env.');
}

const databaseUrl = new URL(configuredConnectionString);
const isLocalDatabase = ['localhost', '127.0.0.1', '::1'].includes(databaseUrl.hostname);
databaseUrl.searchParams.delete('sslmode');
databaseUrl.searchParams.delete('sslrootcert');
databaseUrl.searchParams.delete('sslcert');
databaseUrl.searchParams.delete('sslkey');
databaseUrl.searchParams.delete('ssl');
const connectionString = databaseUrl.toString();
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const configuredCaPath = process.env.SUPABASE_CA_CERT;
const caPath = configuredCaPath
  ? path.isAbsolute(configuredCaPath)
    ? configuredCaPath
    : path.resolve(projectRoot, configuredCaPath)
  : path.join(projectRoot, 'server', 'certs', 'prod-ca-2021.crt');
const ssl = isLocalDatabase ? undefined : {
  rejectUnauthorized: true,
  ca: readFileSync(caPath, 'utf8')
};

const pool = new Pool({
  connectionString,
  ssl,
  max: Number(process.env.DB_POOL_MAX) || (process.env.VERCEL ? 1 : 10),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});

pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL pool error:', error);
});

export default pool;
