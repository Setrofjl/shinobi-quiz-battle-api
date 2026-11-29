# Technical specification: Shinobi Quiz Battle API

Version 1.0.0 · SE1 final · Developer: Gipanao John Lawrenze Fortes (`Setrofjl`) · BSCS 3-1 · Group 2.

## 1. Purpose and scope

Shinobi Quiz Battle is a multiplayer quiz-game backend for the SorSU Bulan Campus library. Players register, join a host-created session, answer questions, earn Chakra rewards, and view Ninja Ranks. Hosts maintain question sets and control session start and close. Administrators manage account roles. The Library Game Hub reads finished-game results from a key-protected endpoint.

This release is the REST API and its PostgreSQL-backed service. It does not include a browser or mobile client, real-time push transport, school single sign-on, password recovery, or persistent object storage for uploaded covers. Clients can explore the API at [Swagger UI](https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1/docs/).

## 2. Architecture

![Request and application architecture](diagrams/architecture.png)

A request passes through Express middleware (Helmet, CORS, JSON parsing, and logging), enters the versioned router, and is guarded and validated before the controller calls a service. Services enforce game and ownership rules, repositories perform Sequelize reads and writes, and models map JavaScript attributes to the migrated PostgreSQL tables. The error middleware serializes application errors into the shared response shape.

| Layer | Folder | Responsibility | Must not |
|---|---|---|---|
| Routes | `src/routes` | Map HTTP method and path to middleware and controller. | Contain database queries or game rules. |
| Validators | `src/validators` | Validate and normalize route, query, and JSON input. | Decide ownership or persist data. |
| Middleware | `src/middlewares` | Authenticate, authorize, validate, upload, and serialize errors. | Implement the game workflow. |
| Controllers | `src/controllers` | Translate HTTP input to service calls and service results to status/body. | Own SQL or business decisions. |
| Services | `src/services` | Enforce ownership, game state, transactions, timing, scoring, and result rules. | Build HTTP responses or write raw route logic. |
| Repositories | `src/repositories` | Encapsulate Sequelize database reads and writes. | Decide user-facing HTTP status codes. |
| Models | `src/models` | Map attributes, tables, and Sequelize associations. | Replace migration constraints or API validation. |

Protected routes run their authentication/role guard before request validation. Swagger UI and the OpenAPI JSON document are served under `/api/v1`.

## 3. Data

![Entity relationship diagram](diagrams/erd.png)

The database has ten application tables. See the [generated data dictionary](data-dictionary.md) for every table, column, type, nullability, default, and database rule.

Primary keys and foreign keys connect accounts to question sets, sessions, player seats, questions, choices, answers, and reward records. The schema requires mandatory columns to be non-null. Unique rules include account school ID and email, one account seat and one avatar per session, a unique session join code, unique choice positions within a question, at most one correct choice per question, one answer per player/question/round, and at most one reward round per answer. Foreign-key delete actions are defined by the migrations: most owned child records cascade, while a question set referenced by a game session is restricted from deletion.

The migrations define no SQL `CHECK` constraints. Application validation enforces rules such as one-to-eight choices with exactly one correct choice, valid state transitions, and non-negative Chakra. The `correctIndex` field remains for compatibility and is derived from the correct normalized choice. Legacy `RewardRound` and `RewardObject` tables remain alongside the current gameplay `reward_rounds` table.

## 4. Security

| Concern | Implementation |
|---|---|
| Passwords | `bcryptjs` hashes passwords with cost factor 10; the API returns neither the hash nor the password. |
| Login and tokens | JWTs are signed with HS256 and `JWT_SECRET`; the configured default lifetime is `1h`. Tokens are stateless and sent as `Authorization: Bearer <token>`. |
| Roles | `requireUser` guards return 401 when identity is missing/invalid and 403 when an authenticated account lacks a required role. Registration always creates `PLAYER`; an admin changes roles. Guards run before validation on protected routes. |
| Login privacy | Unknown school IDs are compared against a dummy bcrypt hash. Unknown IDs and wrong passwords receive the same 401 response. |
| Trust boundary | The server determines question correctness, player progress, game timing, reward objects and values, Chakra updates, and completion. Clients submit identifiers, not trusted scores or correctness. |
| Hub | `/results` requires `X-Hub-Key`; the configured key is compared in constant time. |
| Browser and transport | Helmet adds security headers. CORS allows only configured origins; the checked-in local `.env` value is `http://localhost:5173`. CORS does not authenticate non-browser clients. |
| Cover uploads | One PNG or JPEG file is accepted in the `cover` form field, limited to 1 MB, MIME- and signature-checked, and stored under a generated filename. Oversize uploads receive 413. |

## 5. Quality

The project has 24 passing Jest tests across eight files, including unit tests and HTTP tests using Supertest. `npm run test:coverage` reports 88.41% line coverage. The Postman collection contains 103 saved requests; the release check ran 102 requests and passed all 103 assertions with zero failures. The full A-to-O check finished with 54 passes and zero failures. Its separate Jest coverage summary was 88.31%, also above the 60% requirement; criterion G emitted a non-failing warning because 10 of 15 existing commit messages use the requested type prefix.

`npm run check` rebuilds the configured database and runs the course scorecard, including migrations, seed data, Hub endpoints, auth, the Postman collection, gameplay results, tests, CORS, API documentation, the live deployment, and portfolio requirements. Run it only against a disposable database: it is destructive.

## 6. Deployment

The [Render Blueprint](../render.yaml) defines a Singapore free web service and free PostgreSQL database. The web service builds with `npm ci` and starts with `npm run start:render`, which runs migrations, creates the initial administrator from configured environment values, and starts the server without loading demo seed data.

Production configuration uses `DATABASE_URL`, generated `JWT_SECRET`, `JWT_EXPIRES_IN`, `HUB_API_KEY`, `CORS_ORIGINS`, and optional initial-admin credentials. Local development uses the `DB_*` settings in `.env.example`; `DB_SSL=true` enables PostgreSQL SSL. Keep secrets in the hosting environment, not in the repository.

Live API: <https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1>. The free web service may sleep after inactivity and take time to wake. The free PostgreSQL database expires 30 days after creation; check the Render dashboard for its actual expiry date. No persistent disk is configured, so uploaded cover files may disappear on restart or redeploy.

## 7. Decisions and their reasons

| Decision | Reason | Cost accepted |
|---|---|---|
| Stateless JWT authentication | Any API instance can verify a signed token without a session store. | A token cannot be revoked before its expiry; short lifetimes and secret rotation are the available controls. |
| Offset pagination | It is simple to implement and supports page-number navigation. | Large offsets are slower, and pages can shift while records are added or removed. |
| Normalized `Choice` rows plus `correctIndex` | Choices are independently ordered and constrained, while the legacy game model still has an answer index. | The service must update both representations together in a transaction. |
| Fixed ten-minute game duration | One server-owned duration makes session end and result rules predictable. | The accepted legacy `timeLimit` field does not let a host customize the actual game duration. |
| Separate Reward Round Chakra bonuses | Correct answers and timed bonus claims remain distinct and auditable. | The game has both answer correctness and a separate Chakra score to explain. |
| Render free hosting and local cover storage | It allows a low-cost deployed API and straightforward upload handling. | The service sleeps, the database expires after 30 days, and uploads are not durable. |
