import { Pool } from "pg";

let pool: Pool | null = null;

export function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not configured");
    }
    pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 3,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000,
    });
  }
  return pool;
}

export async function queryDashboard<T = Record<string, unknown>>(sql: string): Promise<T> {
  const client = await getPool().connect();
  try {
    const res = await client.query(sql);
    return res.rows[0] as T;
  } finally {
    client.release();
  }
}