import { createHash, randomBytes } from "node:crypto";
import { getDbPool } from "../db.js";

const STATE_TTL_MS = 10 * 60 * 1000;

function hashState(state: string): string {
  return createHash("sha256").update(state, "utf8").digest("hex");
}

/** Creates an opaque, one-time OAuth state value. Persist only its hash. */
export async function createOAuthState(ownerSubject: string): Promise<string> {
  if (!ownerSubject.trim()) throw new Error("A verified kOS identity is required");

  const state = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + STATE_TTL_MS);

  await getDbPool().query(
    \`INSERT INTO google_oauth_states (state_hash, owner_subject, expires_at)
     VALUES ($1, $2, $3)\`,
    [hashState(state), ownerSubject, expiresAt],
  );

  return state;
}

/** Atomically consumes state once; expired, replayed, or unknown state is rejected. */
export async function consumeOAuthState(state: string): Promise<string | null> {
  if (!state || state.length > 256) return null;

  const result = await getDbPool().query<{ owner_subject: string }>(
    \`UPDATE google_oauth_states
       SET consumed_at = now()
     WHERE state_hash = $1
       AND consumed_at IS NULL
       AND expires_at > now()
     RETURNING owner_subject\`,
    [hashState(state)],
  );

  return result.rows[0]?.owner_subject ?? null;
}
