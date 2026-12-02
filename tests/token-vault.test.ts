import assert from "node:assert/strict";
import { test } from "node:test";
import {
  decryptRefreshToken,
  encryptRefreshToken,
} from "../src/security/token-vault.js";

const TEST_KEY = "a".repeat(64);

test("refresh tokens round-trip through authenticated encryption", () => {
  process.env.TOKEN_ENCRYPTION_KEY = TEST_KEY;
  const token = "refresh-token-test-value";
  const encrypted = encryptRefreshToken(token);

  assert.notEqual(encrypted, token);
  assert.equal(decryptRefreshToken(encrypted), token);
});

test("each encryption uses a fresh IV", () => {
  process.env.TOKEN_ENCRYPTION_KEY = TEST_KEY;
  const first = encryptRefreshToken("same-token");
  const second = encryptRefreshToken("same-token");

  assert.notEqual(first, second);
});

test("tampered ciphertext is rejected", () => {
  process.env.TOKEN_ENCRYPTION_KEY = TEST_KEY;
  const encrypted = encryptRefreshToken("refresh-token-test-value");
  const envelope = JSON.parse(
    Buffer.from(encrypted, "base64").toString("utf8"),
  ) as { ciphertext: string };
  const first = envelope.ciphertext[0];
  envelope.ciphertext = (first === "A" ? "B" : "A") + envelope.ciphertext.slice(1);
  const tampered = Buffer.from(JSON.stringify(envelope), "utf8").toString("base64");

  assert.throws(() => decryptRefreshToken(tampered));
});

test("malformed envelopes are rejected", () => {
  process.env.TOKEN_ENCRYPTION_KEY = TEST_KEY;
  assert.throws(
    () => decryptRefreshToken(Buffer.from("not-json").toString("base64")),
    /malformed/,
  );
});

test("encryption refuses missing or malformed keys", () => {
  const previous = process.env.TOKEN_ENCRYPTION_KEY;
  delete process.env.TOKEN_ENCRYPTION_KEY;

  assert.throws(() => encryptRefreshToken("token"), /64 hexadecimal characters/);

  if (previous === undefined) {
    delete process.env.TOKEN_ENCRYPTION_KEY;
  } else {
    process.env.TOKEN_ENCRYPTION_KEY = previous;
  }
});
