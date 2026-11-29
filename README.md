# kOS-Cloud

The optional cloud synchronization and backup service for **kOS Everywhere**.

kOS-Cloud provides remote services for users who choose to enable cloud features. It is not required for local device discovery, pairing, or device-to-device synchronization.

## Scope

- Optional account and device enrollment services.
- Remote synchronization using the contracts defined by kOS-Core.
- User-authorized backup and restore workflows.
- Device authorization, revocation, and session management.
- Storage quotas, retention, and deletion controls.
- Operational security, auditability, and abuse prevention.

## Non-goals

- Replacing kOS-Connect's local device-to-device path.
- Requiring a cloud account for basic kOS functionality.
- Storing passwords, private keys, or raw device identity secrets.
- Claiming end-to-end encryption before key management and recovery are designed and independently reviewed.
- Implementing a generic file-hosting service unrelated to user-authorized kOS features.

## Current status

**Pre-alpha / architecture phase.** This repository currently contains design requirements only. It does not provide a production API, account system, storage backend, or deployable service.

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

## License

AGPL-3.0-or-later. See LICENSE. Third-party dependencies and assets retain their own licenses and notices.


## Current contract work

The draft cloud object and backup manifest schemas describe metadata for opaque client-encrypted objects. The service is required to store ciphertext only and never receive content keys. This is a design requirement, not an implemented encryption guarantee or running service.

Run schema checks locally with:

```sh
python -m pip install -r requirements-dev.txt
python -m unittest discover -s tests -v
```

See [the object storage contract](docs/object-storage-contract.md) for upload integrity, authorization, retention, and cryptographic design gates.
