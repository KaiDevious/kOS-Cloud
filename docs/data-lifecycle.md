# Data Lifecycle and Privacy Requirements

**Status:** Draft, pre-alpha

## User control

Cloud features are opt-in. Users must be able to see whether cloud sync is enabled, which categories are enabled, which devices are enrolled, and what backup data is retained.

Users must be able to pause sync, revoke a device, export their data, request deletion, and understand applicable retention periods.

## Data minimization

Collect only data needed to provide an enabled feature. Avoid collecting file contents for diagnostics or analytics. Do not collect precise location, contact lists, or unrelated device data as a condition of using sync.

## Data categories

The following are candidate categories and require individual product decisions before launch:

- Account and session metadata.
- Enrolled device public identifiers and capabilities.
- Appearance preferences.
- User-selected files.
- Supported game-save backups.
- Backup manifests and integrity metadata.
- Security and operational events.

Passwords, private keys, recovery secrets, cookies, and reusable access tokens must never be stored as ordinary sync content.

## Retention

Every stored category must have a documented retention period or user-controlled retention rule. Backups, deleted objects, logs, and disaster-recovery copies must be covered by the policy.

Deletion requests must account for replicas and backups. Where immediate removal from immutable backups is not technically possible, disclose the maximum expiration period and prevent restored deleted data from becoming active again.

## Export and account deletion

Before production, define:
- A user-accessible export format.
- Verification requirements for destructive account deletion.
- Device token/session invalidation.
- Primary data deletion behavior.
- Backup and log expiration windows.
- A documented process for legal or security exceptions.

## Transparency

The product privacy notice must explain what is stored, why, where, for how long, who can access it, and whether it is end-to-end encrypted. Do not make claims that exceed the implemented security design.
