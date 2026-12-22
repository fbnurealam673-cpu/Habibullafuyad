import mysql from 'mysql2/promise';

// One shared pool (reused across hot reloads in dev)
const globalForDb = globalThis;

const isLocalHost =
  !process.env.DB_HOST ||
  process.env.DB_HOST === 'localhost' ||
  process.env.DB_HOST === '127.0.0.1';

const useSsl =
  process.env.DB_SSL === 'true' ||
  (!isLocalHost && process.env.DB_SSL !== 'false');

export const pool =
  globalForDb.__pool ||
  mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'freedesh',
    waitForConnections: true,
    connectionLimit: 5,
    // serverless (Vercel): drop idle connections early so a dead one is never reused and hangs the page
    maxIdle: 2,
    idleTimeout: 10000,
    enableKeepAlive: true,
    connectTimeout: 8000,
    charset: 'utf8mb4',
    ...(useSsl
      ? {
          ssl: {
            minVersion: 'TLSv1.2',
            rejectUnauthorized: true,
          },
        }
      : {}),
  });

if (process.env.NODE_ENV !== 'production') globalForDb.__pool = pool;

// Usage: const rows = await query('SELECT * FROM users WHERE id = ?', [id]);
export async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

// Runs several queries as one unit: if any of them fails, nothing is saved.
export async function transaction(work) {
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    const result = await work(async (sql, params = []) => (await c.execute(sql, params))[0]);
    await c.commit();
    return result;
  } catch (e) {
    await c.rollback();
    throw e;
  } finally {
    c.release();
  }
}
