# SE2 handoff: Shinobi Quiz Battle frontend

## Connection

| Item | Value |
|---|---|
| Live API | `https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1` |
| Swagger UI | [Open the interactive API docs](https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1/docs/) |
| OpenAPI JSON | `https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1/openapi.json` |
| Local API | `http://localhost:3001/api/v1` |
| Contract | Hub Contract v1.3; see [OpenAPI source](../src/docs/openapi.yaml) |
| Local CORS origin | `http://localhost:5173` is the current checked-in local allow-list value. |

### Login and CORS

Call `POST /auth/login` with `school_id` and `password`. Keep the returned token in the frontend's in-memory authentication state and attach `Authorization: Bearer <token>` to protected requests. Do not log or include the token in URLs. A 401 means reauthenticate; a 403 means the current account lacks the required role.

The API allows only exact origins listed in `CORS_ORIGINS`; requests without a browser `Origin` header are still usable by server clients. Before connecting a deployed frontend, add its exact origin (scheme and host, no path) to the Render `CORS_ORIGINS` environment variable. Multiple origins are comma-separated; redeploy/restart the service after changing it. The Render Blueprint leaves this setting unsynchronized until it is supplied.

The free web service sleeps after inactivity, so the first request can take time while it starts. A loading/retry message is preferable to treating a cold start as a failed login.

## Screens and the endpoints they use

| Screen or flow | Endpoints |
|---|---|
| Registration and sign-in | `POST /auth/register`, `POST /auth/login` |
| Signed-in account | `GET /auth/me` |
| Host question-set list and creation | `GET /question-sets`, `POST /question-sets` |
| Question-set editor | `GET /question-sets/{id}?include=questions`, `PATCH /question-sets/{id}`, `DELETE /question-sets/{id}` |
| Question and choice editor | `GET` / `POST /question-sets/{id}/questions`, `PATCH` / `DELETE /question-sets/{id}/questions/{questionId}` |
| Cover selection | `PUT /question-sets/{id}/cover` (multipart field `cover`) |
| Host lobby and game control | `POST /sessions`, `GET /sessions/{code}`, `GET /sessions/{code}/players`, `PATCH /sessions/{code}` |
| Player join and rejoin | `POST /sessions/{code}/players` |
| Player gameplay and rewards | `GET /sessions/{code}/question`, `POST /sessions/{code}/answers`, `POST /sessions/{code}/rewards` |
| Results and leaderboard | `GET /sessions/{code}/leaderboard`, `GET /results` (Hub key only) |
| Admin account management | `GET /users`, `PATCH /users/{id}/role` |

Protected calls need the bearer token. Session status, player list, and leaderboard are public by join code. `/results` is not a frontend endpoint; it is for the Library Game Hub and requires the shared key.

## Known limits

- There is no frontend in this repository; SE2 needs to build and deploy it.
- Render's free web service sleeps when idle. The free PostgreSQL database expires 30 days after creation; check the Render dashboard for the actual expiry date.
- The Blueprint has no persistent disk. Cover images are stored on the web service filesystem and may disappear on restart/redeploy.
- Only the configured CORS origins can read responses in browsers. The current local allow-list contains `http://localhost:5173`; configure the deployed frontend origin in Render before browser integration.
- There is no refresh-token/revocation endpoint, password reset, real-time push channel, or role self-service. Tokens expire according to `JWT_EXPIRES_IN`; administrators change roles.
- Game duration is fixed at ten minutes even though session creation accepts the legacy `timeLimit` field. Player question progress is independent, not host-paced.

## Backlog, in priority order

1. **Build the SE2 player and host interface.** It is the missing client for registration, question authoring, lobby, gameplay, and results.
2. **Configure and verify production CORS with the deployed frontend.** Without the exact origin in Render settings, browsers cannot read API responses.
3. **Move cover uploads to durable object storage.** The current local filesystem is ephemeral on the free web service.
4. **Plan production database hosting and backups.** The free database has a 30-day lifetime and is not suitable for permanent game records.
5. **Add account recovery and token lifecycle UX.** There is no password-reset or refresh/revocation endpoint; the UI must handle token expiry and admin support.
6. **Add real-time lobby updates if SE2 requires them.** The API currently exposes polling-friendly HTTP reads and has no WebSocket or push channel.
