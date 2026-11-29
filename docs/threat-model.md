# Initial Cloud Threat Model

**Status:** Initial draft; must evolve with implementation.

## Assets

- Account authentication credentials and recovery factors.
- Device enrollment records and authorization state.
- User-selected sync content and backups.
- Encryption keys and service secrets.
- Tenant metadata and revision history.
- Audit records and operational data.

## Threats

| Threat | Required mitigation |
|---|---|
| Account takeover | Strong authentication, secure recovery, session controls, anomaly response |
| Cross-tenant data access | Server-side tenant isolation and authorization tests |
| Stolen device token | Revocation, short-lived sessions, protected token storage |
| Storage disclosure | Encryption at rest, managed keys, least-privilege access |
| Network interception | TLS and authenticated service endpoints |
| Malicious uploads | Size limits, content validation, safe object handling, malware policy decision |
| Resource exhaustion | Quotas, rate limits, bounded work, abuse monitoring |
| Insider/admin misuse | Least-privilege admin roles, audit trails, access review |
| Secret leakage | Secret manager, log redaction, scanning, rotation |
| Incomplete deletion | Defined retention and verified deletion/backup-expiry workflow |

## Open security decisions

- Account identity provider and recovery process.
- Device authentication and token lifecycle.
- End-to-end encryption scope, metadata leakage, and recovery.
- Object storage isolation and encryption-key hierarchy.
- Abuse reporting and response.
- Backup retention and deletion guarantees.

A threat model review is required before public beta and whenever these trust boundaries change.
