# Opaque Cloud Object Storage Contract

**Status:** Draft, pre-alpha. The schemas define intended metadata only; no storage service is implemented.

## Storage boundary

Cloud storage is optional. Local device-to-device sync must remain usable without a cloud account or internet connection.

The intended cloud object interface stores opaque client-encrypted bytes only. The cloud service must not receive content-encryption keys or plaintext file/game-save content. The `client_encrypted: true` field is a contract requirement, not evidence that an encryption client or service currently exists.

## Object metadata

Use `schemas/cloud-object.schema.json` for object metadata and `schemas/backup-manifest.schema.json` for backup manifests.

- Object IDs are opaque UUIDs.
- Integrity metadata is SHA-256 over ciphertext bytes, not plaintext.
- Each object is bounded to 1 GiB in the initial draft.
- A manifest references object IDs and ciphertext digests; it contains no keys.
- Do not include filesystem paths, passwords, access tokens, private keys, or plaintext content in metadata.
- Treat media-type hints and categories as potentially sensitive metadata; collect only when needed.

## Required service behavior

- Authenticate every request and authorize each object against the authenticated account, enrolled device, and enabled category.
- Never trust client-supplied account IDs as authorization.
- Use idempotency keys for upload initiation/finalization and retryable mutations.
- Verify chunk ordering, final size, and ciphertext digest before making an object available.
- Bound upload size, chunk size, concurrency, and request duration.
- Support resumable uploads without accepting duplicate or reordered chunks as valid content.
- Apply deletion to active replicas and disclose the maximum backup-expiration window.
- Keep security logs free of object contents, keys, tokens, and sensitive filenames.

## Cryptographic design gate

The encryption algorithm, key hierarchy, device enrollment, recovery, multi-device key sharing, rotation, and lost-device behavior are intentionally not specified here. Do not invent a cipher or key-management protocol. Before implementation, choose reviewed standards and maintained libraries, define interoperability test vectors, document recovery tradeoffs, and obtain independent security review.

## Privacy and deletion

Cloud opt-in, category-level controls, export, deletion, and retention disclosures are launch requirements. Deletion must also prevent data removed by the user from silently reappearing after a backup restore.
