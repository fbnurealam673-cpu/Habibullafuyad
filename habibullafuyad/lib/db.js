import mysql from 'mysql2/promise';

// One shared pool (reused across hot reloads in dev)
const globalForDb = globalThis;

export const pool =
  globalForDb.__pool ||
  mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'freedesh',
    waitForConnections: true,
    connectionLimit: 10,
    charset: 'utf8mb4',
  });

if (process.env.NODE_ENV !== 'production') globalForDb.__pool = pool;

// Usage: const rows = await query('SELECT * FROM users WHERE id = ?', [id]);
export async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}
