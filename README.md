# Talent Match
Manage job requirements and candidate skills with transparent matching scores.

## Run locally
Requires Node.js 22.13+ (24 recommended). The standalone HTTP service uses Node's SQLite and does not require npm dependencies.
1. Copy `.env.example` to `.env`.
2. Run `npm start`, then open http://127.0.0.1:3000.
3. Run `npm test` to exercise the domain and HTTP routes.
4. Optional React interface: run `npm install`, then `npm run ui` in another terminal. Vite proxies API requests to port 3000. `npm run build:ui` generates the separate frontend build.
5. Optional NestJS transport: run `npm install`, then `npm run start:nest` instead of the standalone server. It serves the API; use the React console when included or an API client.

Set `APP_API_KEY` for bearer authentication before sharing the service. It binds to localhost by default. Configure an OpenAI-compatible provider using the server-side AI variables only where applicable. No provider keys are embedded. Keep the SQLite file on a persistent volume; do not commit it.

## API
- `POST /api/jobs` — Create job. Example: `{"title": "Mobile Engineer", "skills": "Flutter, Kotlin, REST", "description": "Build reliable mobile applications."}`
- `POST /api/candidates` — Add candidate. Example: `{"name": "Alex Morgan", "skills": "Flutter, REST, Dart", "summary": "Delivered cross-platform apps."}`
- `GET /api/jobs` — List jobs. Example: `{}`
- `GET /api/candidates` — List candidates. Example: `{}`
- `POST /api/match` — Match candidates. Example: `{"jobId": "paste-job-id"}`
- `POST /api/application` — Update application. Example: `{"jobId": "paste-job-id", "candidateId": "paste-candidate-id", "status": "review"}`
- `GET /api/applications` — Pipeline. Example: `{}`
- `POST /api/summary` — Summarise profile. Example: `{"candidateId": "paste-candidate-id"}`

## Architecture
The domain module owns schema setup, input validation and workflows; the HTTP adapter handles JSON transport, authentication and safe errors. SQLite persists application state. The browser console exposes every documented workflow. Tests use isolated in-memory databases. Container configuration is included.

## Scope and deployment notes
Transparent skill overlap is not a hiring decision. No automatic rejection or protected-characteristic scoring; review manually. The optional AI only summarises supplied text.
The standalone service is intended for local development and demonstration; public deployment requires TLS, individual authentication and authorization, monitoring, backups, rate limiting and environment-specific security review. Optional React/NestJS builds require package installation.

