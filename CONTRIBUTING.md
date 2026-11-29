# Contributing to kOS-Cloud

## Before implementation

- Read the contracts in kOS-Core and client requirements in kOS-Connect.
- Keep cloud-specific behavior behind the shared logical sync contract.
- Document personal-data collection, purpose, retention, and deletion for every new data type.
- Never commit secrets, production credentials, private keys, real user data, or database dumps.
- Do not add analytics or telemetry without a documented purpose and user-facing disclosure.

## Pull requests

Include:
1. Service or API behavior being added.
2. Authentication and authorization impact.
3. Data collected and retention/deletion behavior.
4. Threat-model updates.
5. Abuse, rate-limit, and resource-exhaustion considerations.
6. Tests and migration/rollback plan.
7. Compatibility with kOS-Core schemas.

## Security-sensitive changes

Authentication, account recovery, device enrollment, key management, encryption, storage isolation, and deletion require security review before production deployment.

By contributing, you agree that contributions to this repository are provided under AGPL-3.0-or-later, subject to applicable third-party rights.
