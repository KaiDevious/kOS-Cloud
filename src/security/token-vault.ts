import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const ENVELOPE_VERSION = 1;
const ALGORITHM = "aes-256-gcm";
const IV_BYTES = 12;
const TAG_BYTES = 16;

export interface EncryptedTokenEnvelope {
  version: 1;
  algorithm: "aes-256-gcm";
  iv: string;
  tag: string;
  ciphertext: string;
}

function readKey(keyHex = process.env.TOKEN_ENCRYPTION_KEY): Buffer {
  if (!keyHex || !/^[a-fA-F0-9]{64}$/.test(keyHex)) {
    throw new Error("TOKEN_ENCRYPTION_KEY must be exactly 64 hexadecimal characters (32 bytes)");
  }
  return Buffer.from(keyHex, "hex");
}

/** Encrypts a Google refresh token before it is persisted. */
export function encryptRefreshToken(token: string): string {
  if (!token) throw new Error("Cannot encrypt an empty refresh token");

  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, readKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  const envelope: EncryptedTokenEnvelope = {
    version: ENVELOPE_VERSION,
    algorithm: ALGORITHM,
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
    ciphertext: ciphertext.toString("base64"),
  };

  return Buffer.from(JSON.stringify(envelope), "utf8").toString("base64");
}

/** Authenticates and decrypts a token envelope. Tampering causes decryption to fail. */
export function decryptRefreshToken(serializedEnvelope: string): string {
  let envelope: EncryptedTokenEnvelope;

  try {
    envelope = JSON.parse(
      Buffer.from(serializedEnvelope, "base64").toString("utf8"),
    ) as EncryptedTokenEnvelope;
  } catch {
    throw new Error("Stored refresh-token envelope is malformed");
  }

  if (
    envelope.version !== ENVELOPE_VERSION ||
    envelope.algorithm !== ALGORITHM ||
    typeof envelope.iv !== "string" ||
    typeof envelope.tag !== "string" ||
    typeof envelope.ciphertext !== "string"
  ) {
    throw new Error("Stored refresh-token envelope has an unsupported format");
  }

  const iv = Buffer.from(envelope.iv, "base64");
  const tag = Buffer.from(envelope.tag, "base64");
  const ciphertext = Buffer.from(envelope.ciphertext, "base64");

  if (iv.length !== IV_BYTES || tag.length !== TAG_BYTES || ciphertext.length === 0) {
    throw new Error("Stored refresh-token envelope has invalid lengths");
  }

  const decipher = createDecipheriv(ALGORITHM, readKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}
