import { getDbPool } from "../db.js";

export interface ClaimedSyncJob {
  connectionId: string;
  ownerSubject: string;
  encryptedRefreshToken: string;
  historyId: string | null;
}

const LOCK_SECONDS = 300;

/** Schedules a connection for durable background synchronization. */
export async function enqueueSync(connectionId: string, runAt = new Date()): Promise<void> {
  await getDbPool().query(
    \`INSERT INTO gmail_sync_jobs (connection_id, next_run_at)
     VALUES ($1, $2)
     ON CONFLICT (connection_id) DO UPDATE
       SET next_run_at = LEAST(gmail_sync_jobs.next_run_at, EXCLUDED.next_run_at),
           updated_at = now()\`,
    [connectionId, runAt],
  );
}

/**
 * Claims due jobs safely across multiple worker instances.
 * SKIP LOCKED prevents two workers from processing the same job concurrently.
 */
export async function claimDueSyncJobs(limit = 5): Promise<ClaimedSyncJob[]> {
  const client = await getDbPool().connect();

  try {
    await client.query("BEGIN");
    const selected = await client.query<{
      connection_id: string;
      owner_subject: string;
      refresh_token_envelope: string;
      history_id: string | null;
    }>(
      \`SELECT j.connection_id, c.owner_subject, c.refresh_token_envelope, c.history_id
         FROM gmail_sync_jobs j
         JOIN google_connections c ON c.id = j.connection_id
        WHERE c.sync_enabled = true
          AND j.next_run_at <= now()
          AND (j.locked_until IS NULL OR j.locked_until < now())
        ORDER BY j.next_run_at ASC
        FOR UPDATE OF j SKIP LOCKED
        LIMIT $1\`,
      [Math.max(1, Math.min(limit, 25))],
    );

    const ids = selected.rows.map((row) => row.connection_id);
    if (ids.length > 0) {
      await client.query(
        \`UPDATE gmail_sync_jobs
            SET locked_until = now() + ($2 * interval '1 second'),
                attempt_count = attempt_count + 1,
                updated_at = now()
          WHERE connection_id = ANY($1::text[])\`,
        [ids, LOCK_SECONDS],
      );
    }

    await client.query("COMMIT");
    return selected.rows.map((row) => ({
      connectionId: row.connection_id,
      ownerSubject: row.owner_subject,
      encryptedRefreshToken: row.refresh_token_envelope,
      historyId: row.history_id,
    }));
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

/** Marks a job successful and schedules its next periodic run. */
export async function completeSyncJob(
  connectionId: string,
  nextRunAt: Date,
  newHistoryId?: string,
): Promise<void> {
  const client = await getDbPool().connect();
  try {
    await client.query("BEGIN");
    await client.query(
      \`UPDATE google_connections
          SET history_id = COALESCE($2, history_id),
              last_synced_at = now(),
              updated_at = now()
        WHERE id = $1\`,
      [connectionId, newHistoryId ?? null],
    );
    await client.query(
      \`UPDATE gmail_sync_jobs
          SET next_run_at = $2,
              locked_until = NULL,
              attempt_count = 0,
              last_error_code = NULL,
              updated_at = now()
        WHERE connection_id = $1\`,
      [connectionId, nextRunAt],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

/** Releases a failed job with bounded exponential backoff and a non-sensitive error code. */
export async function retrySyncJob(
  connectionId: string,
  errorCode: string,
  attemptCount: number,
): Promise<void> {
  const delaySeconds = Math.min(6 * 60 * 60, 30 * 2 ** Math.min(attemptCount, 10));
  await getDbPool().query(
    \`UPDATE gmail_sync_jobs
        SET next_run_at = now() + ($2 * interval '1 second'),
            locked_until = NULL,
            last_error_code = $3,
            updated_at = now()
      WHERE connection_id = $1\`,
    [connectionId, delaySeconds, errorCode.slice(0, 64)],
  );
}
