# SE2 handoff: Shinobi Quiz Battle frontend

## Connection

| Item | Value |
|---|---|
| Base URL (production) | https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1 |
| Base URL (local) | http://localhost:3001/api/v1 |
| Contract | Hub Contract v1.3; source `src/docs/openapi.yaml`; live docs https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1/docs/ |
| CORS | Add the exact frontend origin (scheme, host, and port) to the comma-separated `CORS_ORIGINS` setting. Local Vite at `http://localhost:5173` is already allowed. |
| Login | Call `POST /auth/login`, keep the returned JWT in an appropriately protected client store, and send `Authorization: Bearer <token>`. On 401, clear the token and ask the user to log in again. |
| First request | The free Render service sleeps after 15 minutes idle; first request may wait for a cold start. Show a loading/retry state without creating duplicate writes. |

## Screens and the endpoints they use

| Screen or flow | Endpoints |
|---|---|
| Register and sign in | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Host question library | `GET/POST /question-sets`, `GET/PATCH/DELETE /question-sets/{id}`, question routes under `/question-sets/{id}/questions`, `PUT /question-sets/{id}/cover` |
| Host lobby and player join | `POST /sessions`, `GET/PATCH /sessions/{code}`, `POST/GET /sessions/{code}/players` |
| Admin account management | `GET /users`, `PATCH /users/{id}/role` |
| Hub results | `GET /results?since={ISO-date-time}` with `X-Hub-Key` |

Protected calls need the bearer token. Session status, player list, and leaderboard are public by join code. `/results` is not a frontend endpoint; it is for the Library Game Hub and requires the shared key.

* Free web service sleeps after 15 minutes idle.
* Free PostgreSQL database expires 30 days after creation.
* Uploaded cover pictures are on local service storage and disappear on restart; use durable object storage before relying on them.
* Current API has no answer-submission or reward-round gameplay endpoint. `Answer`, `RewardRound`, and `RewardObject` are schema/data concepts, not a playable API flow. Numeric result ranks exist; named Ninja Rank tiers do not.
* New seats are limited to 30 players per session and one running game per account.

Prioritized backlog:

1. Add authenticated answer submission, server-side timing/scoring, and completion tracking with focused integration tests.
2. Implement the Reward Round API/service, including object selection, the five-second cutoff, and non-negative Chakra scoring if those are the finalized game rules.
3. Add durable cover-image storage and document its URL lifecycle.
4. Define named Ninja Rank tiers with the product owner and expose them consistently in results.
5. Add frontend screens for account recovery, gameplay, reconnect/rejoin, and friendly handling of 401/409/503 responses.
