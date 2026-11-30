# kOS-Mail Integration Boundary

Status: planning only. This document does not add a mail server, mailbox API, or stable Cloud authentication contract.

## Responsibility split

- kOS-Mail owns mail-provider integration, mailbox data, message operations, and mail-specific security.
- kOS-PhoneOS owns the mobile UI and device lifecycle.
- kOS-Cloud owns optional kOS account, device enrollment, and user-authorized sync/backup capabilities.
- kOS-Core owns canonical shared device and sync contracts.

## Identity and authorization

A kOS-Cloud account is not an email mailbox and must not be treated as proof of authorization to a third-party mail provider. Mail-provider authorization is separate, explicit, least-privilege, and independently revocable. Cloud device enrollment may provide device context, but it does not replace provider authorization.

## Data boundaries

Cloud must not receive raw message bodies, attachments, or mail-provider credentials by default. Any future mail-related backup or settings sync must be explicitly opt-in, use the approved Cloud object contract, and satisfy the encryption/key-management, retention, export, deletion, and recovery requirements before implementation.

## Contract dependencies

Do not define Mail-specific production endpoints, token formats, or account identifiers in Cloud until the Cloud API, authentication model, and kOS-Core contracts are stable and reviewed. Cloud's current API surface is conceptual.

## Failure independence

Mail-provider access should remain available when Cloud is disabled or unavailable. Cloud outages must not block local mail reading or sending through the configured provider.