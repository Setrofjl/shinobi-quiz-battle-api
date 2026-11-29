# Technical specification: Shinobi Quiz Battle API

Version 1.0.0 · SE1 backend · Gipanao John Lawrenze Fortes (Setrofjl), BSCS 3-1 · Game concept: Group 2.

## 1. Purpose and scope

Shinobi Quiz Battle is a classroom quiz tournament for SorSU Bulan Campus. Players register and join a host's session, hosts maintain question sets and control session state, and administrators manage account roles. The Library Game Hub reads closed-game results through the Hub Contract. SE1 provides the Express and PostgreSQL API; SE2 can build the browser experience against the documented contract. This API build has no public answer-submission endpoint or reward-round gameplay endpoint.

## 2. Architecture

![Request and application architecture](diagrams/architecture.png)

A request passes through Express proxy settings, Helmet, CORS, JSON parsing, then `/api/v1` routes. Protected routes resolve a bearer token into `req.user`; route validators check input, controllers translate HTTP to service calls, services enforce game rules, repositories perform Sequelize reads/writes, and the error middleware formats failures.

| Layer | Folder | Responsibility | Must not |
|---|---|---|---|
| Routes | `src/routes` | Bind HTTP verbs and paths to middleware and controllers. | Contain database queries or game policy. |
| Validators | `src/validators` | Validate request fields, pagination, and choice rules. | Trust client-supplied identity or ownership. |
| Controllers | `src/controllers` | Map request data to services and responses. | Implement cross-record business rules. |
| Services | `src/services` | Enforce ownership, session transitions, and result ranking. | Construct SQL from client-provided identifiers. |
| Repositories | `src/repositories` | Encapsulate Sequelize queries and transactions. | Decide HTTP status codes. |
| Models | `src/models` | Describe the Sequelize entities and associations used by the API. | Replace database migration history. |

## 3. Data

The database has nine application tables: `Answer`, `Choice`, `GameSession`, `Player`, `Question`, `QuestionSet`, `RewardObject`, `RewardRound`, and `users`. See the [generated data dictionary](data-dictionary.md) for every column.

The database has ten application tables. See the [generated data dictionary](data-dictionary.md) for every table, column, type, nullability, default, and database rule.

Migrations define primary keys and foreign keys; account school IDs and emails, session join codes, player nicknames per session, and player seats per account/session are unique. Foreign-key and unique violations are translated by `src/errors/constraint-map.js`; unmapped constraints return the standard conflict error. `RewardRound`, `RewardObject`, and `Answer` are present in the schema and demo data, but this API does not expose gameplay routes for creating them. The API uses `Player.chakra` as the score and calculates numeric Ninja rank positions for completed players in results; it does not define named rank tiers.

## 4. Security

| Concern | Implementation |
|---|---|
| Passwords | Store bcrypt hashes only; the original password is never persisted or returned. |
| Login and tokens | Login returns a signed JWT; protected requests use `Authorization: Bearer <token>`. Invalid and unknown account credentials share one 401 response. |
| Roles | New registrations are always `PLAYER`; role changes require an administrator. Ownership is checked server-side. |
| Input | Express validators constrain strings, IDs, pagination, statuses, and choices; uploads accept verified PNG/JPEG files up to 1 MB. |
| Trust boundary | The server assigns the user ID, seat, score, position, and question correctness; client-supplied roles, host IDs, and score values are not trusted. |
| Browsers (CORS) | Only comma-separated `CORS_ORIGINS` entries are allowed; requests without an Origin header remain usable by non-browser clients. |
| The Hub | `GET /results` requires the configured `X-Hub-Key`; it returns only finished games. |

## 5. Quality

Jest has 19 passing unit and HTTP tests across six files; measured line coverage is 81.71%. The Postman collection completed 63 requests and 64 assertions with no failures in the automatic check. `npm run check` verifies migrations, seeded behavior, Hub Contract responses, authentication, CORS, OpenAPI, and documentation. `npm run check` rebuilds the database configured for its process, so it should be run only against a disposable development database.

## 6. Deployment

Render's Blueprint in `render.yaml` provisions a free web service and PostgreSQL database. `npm run start:render` applies migrations, creates the configured initial administrator if absent, and starts the server; it does not run seeders. The live base URL is https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1 and the interactive docs are at https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1/docs/.

The free web service sleeps after 15 minutes without activity. The free PostgreSQL database expires 30 days after creation. Uploaded pictures live on the service filesystem and disappear on restart. The four dashboard-only values are `HUB_API_KEY`, `CORS_ORIGINS`, `ADMIN_SCHOOL_ID`, and `ADMIN_PASSWORD`; no secret values belong in this document.

## 7. Decisions and their reasons

| Decision | Reason | Cost accepted | Alternative not taken |
|---|---|---|---|
| Use PostgreSQL with Sequelize migrations. | The API needs relational constraints and repeatable schema evolution. | Migration changes require coordinated deploys and a running database. | In-memory or file-based storage. |
| Use bcrypt and JWT bearer authentication. | Passwords remain one-way hashed and API requests stay stateless. | Password changes do not revoke issued tokens before expiry. | Store plaintext passwords or maintain server sessions. |
| Separate controllers, services, and repositories. | HTTP formatting, business rules, and persistence remain independently testable. | More modules and call boundaries to maintain. | Put route, SQL, and policy logic in one handler. |
| Keep choices normalized in `Choice` and update them transactionally. | Correct choices and choice positions remain consistent with a question. | Nested question writes need transaction handling and additional queries. | Embed choices only in JSON or rely solely on `correctIndex`. |
| Let the server assign seat identity and score, with Chakra as the stored score. | Clients cannot award themselves points or occupy another account's seat. | The frontend must wait for server decisions and the current build has no answer endpoint. | Trust client-submitted score values. |
| Return numeric Ninja rank positions from completed-game results. | The Hub needs a stable ordered result; ties share a rank and incomplete players have no rank. | Named Ninja rank tiers and progression are not included. | Return only an unsorted score list. |
| Retain `RewardRound` and `RewardObject` in the schema without inventing API flows. | These are part of the migrated game data and seeded examples. | The reward-round feature is not playable through this API until endpoints and services are built. | Silently remove the tables or claim an unimplemented feature works. |
| Store uploaded covers on the service filesystem. | It keeps the initial deployment simple and avoids an external storage dependency. | Uploaded files disappear after an instance restart. | Add object storage and its operational cost. |
