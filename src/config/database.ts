import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
  host: process.env.PGHOST ?? "localhost",
  port: Number(process.env.PGPORT ?? 5432),
  database: process.env.PGDATABASE ?? "resource_crud",
  user: process.env.PGUSER ?? "postgres",
  password: process.env.PGPASSWORD ?? "postgres",
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export async function query<T extends pg.QueryResultRow = pg.QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<pg.QueryResult<T>> {
  return pool.query<T>(text, params);
}

export async function getClient(): Promise<pg.PoolClient> {
  return pool.connect();
}

export function releaseClient(client: pg.PoolClient): void {
  client.release();
}

export async function endPool(): Promise<void> {
  await pool.end();
}

export async function releaseClientAndEndPool(client: pg.PoolClient): Promise<void> {
  client.release();
  await pool.end();
}

export default pool;
