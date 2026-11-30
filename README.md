# kOS-Cloud

Backend services for the kOS ecosystem. The first integration being developed is **kOS-Mail**, with Gmail OAuth and background synchronization.

## Current status

- [x] Node.js 22+ and TypeScript service scaffold
- [x] Express HTTP server with security headers
- [x] Health endpoint at `GET /health`
- [x] Environment template; real credentials are excluded from Git
- [ ] Google server-side OAuth code exchange
- [ ] Encrypted refresh-token persistence in PostgreSQL
- [ ] Gmail message and label API
- [ ] Background synchronization worker
- [ ] Authenticated API for kOS-Mail

## Run locally

1. Install Node.js 22 or newer and PostgreSQL.
2. Copy `.env.example` to `.env` and fill in the local database settings.
3. Install dependencies with `npm install`.
4. Start the development server with `npm run dev`.

The health endpoint is available at `http://localhost:8080/health`.

## Google OAuth credentials

The Android OAuth client ID is used by the Android application. The backend must use a separate Google OAuth **Web application** client ID and client secret for server-side authorization-code exchange. Configure the web client in Google Cloud Console, then store its values as deployment secrets:

- `GOOGLE_WEB_CLIENT_ID`
- `GOOGLE_WEB_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URI` (only when required by the configured OAuth flow)

Never commit the client secret, access tokens, refresh tokens, or the token-encryption key. The backend will store refresh tokens encrypted at rest; the phone must not receive or persist a long-lived refresh token.

## Deployment configuration

Provide `DATABASE_URL` and a 32-byte `TOKEN_ENCRYPTION_KEY` (64 hexadecimal characters) through the hosting provider's secret manager. Do not put production secrets in GitHub repository files.
