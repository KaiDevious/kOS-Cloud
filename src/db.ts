import { Pool } from "pg";

let pool: Pool | undefined;

/** Lazily creates the PostgreSQL pool so health checks can run without DB secrets. */
export function getDbPool(): Pool {
  if (pool) return pool;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required for persistent kOS-Cloud operations");
  }

  pool = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    application_name: "kos-cloud",
    // Enable TLS explicitly in hosted deployments with PGSSL=true.
    ssl: process.env.PGSSL === "true" ? { rejectUnauthorized: true } : undefined,
  });

  pool.on("error", (error) => {
    // Do not log connection strings, query values, or token material.
    console.error("kOS-Cloud PostgreSQL pool error", {
      name: error.name,
      code: "code" in error ? error.code : undefined,
    });
  });

  return pool;
}

export async function closeDbPool(): Promise<void> {
  if (!pool) return;
  const current = pool;
  pool = undefined;
  await current.end();
}
