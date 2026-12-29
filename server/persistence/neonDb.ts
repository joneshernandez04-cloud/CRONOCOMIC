import pg from 'pg';

const { Pool } = pg;

export type SqlClient = Pick<pg.PoolClient, 'query' | 'release'>;
export type SqlPool = Pick<pg.Pool, 'query' | 'connect' | 'end'>;

export function createNeonPool(connectionString: string = process.env.DATABASE_URL || ''): pg.Pool | null {
  const url = connectionString.trim();
  if (!url) return null;

  const isLocal = url.includes('localhost') || url.includes('127.0.0.1');
  return new Pool({
    connectionString: url,
    max: Number.parseInt(process.env.PG_POOL_MAX || '10', 10),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    ssl: isLocal ? false : { rejectUnauthorized: true },
  });
}

export async function checkNeonHealth(
  pool: SqlPool | null,
  timeoutMs = 1500
): Promise<'not_configured' | 'ok' | 'degraded'> {
  if (!pool) return 'not_configured';
  let timer: NodeJS.Timeout | undefined;
  try {
    await Promise.race([
      pool.query('SELECT 1'),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('DB_HEALTH_TIMEOUT')), timeoutMs);
        timer.unref();
      }),
    ]);
    return 'ok';
  } catch {
    return 'degraded';
  } finally {
    if (timer) clearTimeout(timer);
  }
}
