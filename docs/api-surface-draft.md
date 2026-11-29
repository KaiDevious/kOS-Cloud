# Draft Cloud API Surface

**Status:** Conceptual only; not a stable API specification.

This document lists service capabilities for planning. It does not define production routes, request bodies, authentication, or response formats.

## Candidate capability groups

- Account: enroll, authenticate, inspect session, sign out.
- Devices: enroll, list, inspect, revoke.
- Sync: read manifest, submit changes, fetch changes.
- Objects: initiate upload, upload chunks, finalize, download, verify integrity.
- Backups: create, list, restore, delete.
- Privacy: export account data, request account deletion, inspect retention controls.

## Contract rules

- Use kOS-Core schemas for shared device and sync data.
- Authenticate every request and authorize every object against account, device, and category.
- Use idempotency keys for operations that may be retried.
- Return structured errors for unsupported schema versions, revoked devices, quota limits, and authorization failures.
- Never trust a client-provided account or tenant identifier without verifying it against the authenticated principal.
- Apply pagination and bounded request sizes.
- Do not expose internal storage paths or secret identifiers.

## Not yet decided

The service language, framework, database, cloud provider, API versioning details, account provider, and public endpoint names remain open. Select them only after documenting deployment, security, privacy, cost, and maintenance requirements.
