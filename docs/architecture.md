# kOS-Cloud Architecture

**Status:** Draft, pre-alpha  
**Date:** 2026-11-29

## 1. Role in the ecosystem

kOS-Cloud is an optional remote service for synchronization and backup. Local pairing and local sync remain available through kOS-Connect without a cloud account.

The service consumes the canonical data contracts and schemas from kOS-Core. It must not create incompatible cloud-only meanings for shared records.

## 2. Logical components

- **API gateway:** validates requests, enforces TLS, limits request sizes, and applies rate limits.
- **Identity and account service:** authenticates users using a selected identity model; exact provider and recovery policy remain undecided.
- **Device registry:** records enrolled device public identities, capabilities, and revocation status.
- **Authorization service:** evaluates account, device, and per-category permissions on every operation.
- **Sync service:** exchanges versioned manifests and changes using kOS-Core contracts.
- **Object storage:** stores user-authorized file or backup objects with integrity metadata and tenant isolation.
- **Metadata database:** stores only required account, device, revision, and service metadata.
- **Key management:** protects service secrets and storage encryption keys using managed key facilities.
- **Audit and operations:** records security-relevant events without logging secrets or file contents.

These are logical boundaries, not a commitment to a specific programming language, cloud provider, database, or deployment platform.

## 3. Trust boundaries

- Client devices are not inherently trusted because they belong to an account.
- Account authentication does not replace per-device authorization.
- A device must be explicitly enrolled and revocable.
- Storage access must be scoped to the authenticated account, device, and data category.
- Administrative access is separate from user access and must be least-privilege and auditable.

## 4. Data protection

All external network traffic MUST use TLS. Stored data MUST be encrypted at rest. Tenant isolation and authorization must be enforced server-side, not trusted to client-supplied identifiers.

End-to-end encryption for private content is a target that requires a separate protocol and key-management design. Until that design is implemented and reviewed, documentation must not imply that service operators cannot access stored content.

## 5. Optional operation

- Cloud enrollment is opt-in.
- Cloud sync can be paused or disabled without breaking local pairing.
- Clients must clearly identify which data categories are sent to the cloud.
- Cloud outages must not block local device-to-device workflows.
- A client must not silently switch from local to cloud transfer without user-visible policy and authorization.

## 6. Proposed service areas

These are conceptual areas, not stable endpoint commitments:

- Account and session management.
- Device enrollment, listing, and revocation.
- Sync manifest and change exchange.
- User-authorized object upload/download.
- Backup listing, restore, and deletion.
- Account export and deletion requests.

Detailed routes, request schemas, authentication mechanisms, quotas, and error contracts must be specified before implementation.

## 7. Production gates

Before public beta, complete:
- Account and recovery threat model.
- Device enrollment and revocation protocol.
- E2E encryption decision and key recovery design.
- Data classification and retention schedule.
- Tenant-isolation and authorization tests.
- Backup restoration and deletion verification.
- Rate limiting, abuse handling, monitoring, and incident response.
- Privacy notice and user-facing cloud controls.
