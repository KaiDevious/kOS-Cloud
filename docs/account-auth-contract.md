# kOS Account Authentication Contract

Status: proposed implementation contract for review. This document describes the standalone kOS identity system; it is not evidence that account authentication is implemented or deployed.

## Identity boundary

- kOS Accounts are owned and authenticated by kOS. Google sign-in is not the identity provider.
- Connecting Gmail is a separate, optional provider authorization. A Gmail address does not automatically create, authenticate, or link a kOS Account.
- A kOS Account is optional. Local device pairing and device-to-device synchronization must continue without a Cloud account.
- Cloud APIs derive the account subject only from a server-verified session. They must never trust a client-supplied `ownerSubject`, account ID, or email as proof of identity.

## Initial sign-in model

- Use email address plus password for registration and sign-in.
- Normalize email addresses consistently before uniqueness checks.
- Require email verification before enabling account-owned Cloud data or Gmail connection operations.
- Do not expose whether an email address is registered in login, verification-resend, or password-reset responses.
- Do not support passwordless Google login as an implicit fallback.
- Usernames/display names may be added as profile fields later; they are not authentication credentials in this first contract.

## Password and credential handling

- Hash passwords with Argon2id using deployment-reviewed parameters and a unique salt per password.
- Never store or log plaintext passwords, password-reset secrets, verification tokens, or session tokens.
- Store only a cryptographic hash of one-time verification and reset tokens. Tokens must be generated with a cryptographically secure random generator, expire, and be single-use.
- Apply request-size limits, per-IP and per-account rate limits, generic error messages, and abuse monitoring to registration, login, verification, and reset endpoints.
- Do not silently truncate passwords. Enforce a documented maximum input size and permit long passphrases.

## Sessions

- Use opaque, high-entropy session/refresh tokens. Store only token hashes server-side.
- Rotate refresh tokens on use; revoke the prior token atomically and detect reuse.
- Support per-device sessions with creation time, last-used time, and explicit revocation.
- Keep access credentials short-lived. Native clients may hold refresh credentials only in platform secure storage; web clients should use Secure, HttpOnly, SameSite cookies with CSRF protection for state-changing cookie-authenticated requests.
- Logout revokes the current session. Account-wide logout revokes all sessions.
- Do not put secrets in URLs, browser local storage, analytics, logs, or error messages.

## Required lifecycle operations

1. Register account and issue an email-verification challenge.
2. Verify email using a single-use, expiring token.
3. Sign in and create a device-scoped session.
4. Refresh with rotation and reuse detection.
5. Sign out current session and revoke sessions/devices.
6. Request password reset using a generic response; complete reset with a single-use, expiring token and revoke existing sessions.
7. Change email only after re-authentication and verification of the new address.
8. Retrieve and update non-sensitive profile fields.

## Authorization rules

- Authentication middleware resolves a verified account subject from the session record.
- Every account-owned query is scoped using that resolved subject on the server.
- Device enrollment, Gmail connections, sync objects, backups, and quotas must reference the verified subject through foreign keys or equivalent enforced ownership constraints.
- Gmail OAuth state must be bound to the authenticated account subject on the server and consumed once. The callback must not accept an arbitrary owner subject from the browser.
- Provider tokens remain in the encrypted token vault and are never returned to clients.

## Data model requirements

The implementation migration should provide:
- accounts with stable opaque IDs, normalized unique email, password hash, verification state, and timestamps;
- one-time email verification and password-reset token hashes with expiry and consumption timestamps;
- per-device sessions with hashed refresh token, expiry, rotation/revocation metadata, and safe device labels;
- indexes for normalized email lookup, token lookup, and session expiry/revocation cleanup.

Do not store passwords or raw one-time/session tokens in audit events.

## Deployment gates

Before production use:
- configure a real transactional email provider and verified sender domain;
- keep mail-provider credentials, database credentials, and encryption keys in a secret manager;
- enforce HTTPS, secure cookie settings, CSRF protections where cookies are used, and trusted proxy configuration;
- validate rate limits and account enumeration resistance;
- test password hashing, token expiry, single-use behavior, refresh rotation, reuse detection, session revocation, and cross-account isolation;
- complete security review and operational recovery procedures.

## Explicit non-goals

- No Google-based kOS account sign-in.
- No requirement to connect Gmail to create a kOS Account.
- No cloud-account requirement for local sync.
- No claim that the account system is production-ready until implementation, tests, email delivery, deployment, and security review are complete.
