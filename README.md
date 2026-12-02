# kOS-Cloud

The optional cloud synchronization and backup service for **kOS Everywhere**.

kOS-Cloud provides remote services for users who choose to enable cloud features. It is not required for local device discovery, pairing, or device-to-device synchronization.

## Scope

- Optional kOS Account and device enrollment services.
- Remote synchronization using the contracts defined by kOS-Core.
- User-authorized backup and restore workflows.
- Device authorization, revocation, and session management.
- Storage quotas, retention, and deletion controls.
- Operational security, auditability, and abuse prevention.
- A separate kOS-Mail integration for server-side Google OAuth and background Gmail synchronization.

## Non-goals

- Replacing kOS-Connect's local device-to-device path.
- Requiring a cloud account for basic kOS functionality.
- Storing plaintext passwords, private keys, or raw device identity secrets.
- Claiming end-to-end encryption before key management and recovery are designed and independently reviewed.
- Implementing a generic file-hosting service unrelated to user-authorized kOS features.
- Treating a Google mailbox or its provider credentials as ordinary kOS sync data.

## Current status

**Pre-alpha / implementation foundation.** The repository contains architecture and data-contract documentation, client-encrypted object and backup schemas, and an initial Node.js/TypeScript backend scaffold for kOS-Mail's Google OAuth and background-sync integration. A proposed standalone kOS Account authentication contract is documented in [docs/account-auth-contract.md](docs/account-auth-contract.md). The scaffold exposes a health endpoint and includes PostgreSQL schema, OAuth-state storage, a refresh-token encryption helper, and a durable sync queue. It does not yet provide production account authentication, OAuth callback routes, a Gmail worker, general Cloud sync APIs, or a deployed service.

## Architecture dependencies

- [kOS-Core](https://github.com/KaiDevious/kOS-Core) defines shared sync schemas and protocol semantics.
- [kOS-Connect](https://github.com/KaiDevious/kOS-Connect) provides client-side cloud connectivity and authorization workflows.
- Each OS repository owns its platform UI and local secure storage.

## Core principles

1. Cloud is optional and explicitly enabled by the user.
2. Local sync continues to work without cloud availability.
3. Authenticate and authorize every device and operation.
4. Enforce user-selected sync categories and least privilege.
5. Encrypt network traffic and stored data.
6. Provide clear retention, export, and deletion controls.
7. Do not log secrets or user file contents.
8. Publish security and service-status information.

## Backend development

The initial service scaffold uses Node.js 22+, TypeScript, Express, and PostgreSQL.

- Copy .env.example to .env for local development.
- Install dependencies with npm install.
- Start the server with npm run dev.
- Check service health at http://localhost:8080/health.
- Run validation with npm run typecheck, npm test, and npm run build.
- Apply the initial Gmail connection schema with psql "$DATABASE_URL" -f migrations/001_gmail_connection_storage.sql.

Use a Google OAuth Web application client for server-side code exchange. Keep its client secret and TOKEN_ENCRYPTION_KEY in a deployment secret manager; never commit real values. The phone must not receive a long-lived refresh token.

## Current contract work

- [Account authentication contract](docs/account-auth-contract.md): standalone kOS email-and-password identity, verification, sessions, and authorization boundaries. This is a proposed contract, not implemented authentication.
- [Object storage contract](docs/object-storage-contract.md): opaque client-encrypted objects, upload integrity, authorization, retention, and cryptographic design gates.

The draft cloud object and backup manifest schemas describe metadata for opaque client-encrypted objects. The service is required to store ciphertext only and never receive content keys. This is a design requirement, not an implemented encryption guarantee or running service.

Run schema checks locally with:

    python -m pip install -r requirements-dev.txt
    python -m unittest discover -s tests -v

## License

AGPL-3.0-or-later. See LICENSE. Third-party dependencies and assets retain their own licenses and notices.
