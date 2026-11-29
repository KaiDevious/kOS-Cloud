# Security Policy

## Reporting

Do not publish exploitable details in public issues. Use GitHub private vulnerability reporting if enabled, or contact the repository owner through a private channel. Include affected version/commit, reproduction steps, impact, and mitigation suggestions. Do not include real credentials, private keys, tokens, or personal data.

## Service security requirements

- TLS for all external network connections.
- Strong authentication and per-operation authorization.
- Per-user and per-device isolation enforced server-side.
- Explicit device enrollment and revocation.
- Rate limits, quotas, request-size limits, and abuse monitoring.
- Encryption at rest with managed key rotation.
- Secrets stored in a dedicated secret-management system, not source code or logs.
- Backups protected with access controls and tested restoration.
- Logs must exclude passwords, tokens, private keys, and user file contents.
- Deletion and retention policies must be enforceable and documented.
- Administrative access must be least-privilege and auditable.

## Encryption claims

End-to-end encryption is a target for private user content, not an implemented or finalized guarantee. Do not describe the service as end-to-end encrypted until the protocol, metadata exposure, key recovery, device enrollment, and independent review are complete.

## Incident response

Before production launch, maintainers must document incident triage, containment, credential/key rotation, user notification criteria, backup recovery, and post-incident review.
