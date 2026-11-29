# Development journey: Shinobi Quiz Battle API

Student: Gipanao John Lawrenze Fortes · Section: BSCS 3-1 · Game concept: Group 2.

## M1 · Accounts, passwords, and tokens

- Goal: Add password registration/login, JWT authentication, and administrator-only account management.
- Built: `/auth/register`, `/auth/login`, `/auth/me`, `/users`, and `/users/{id}/role`, plus the password migration and demo-password seeder.
- Decision: Store bcrypt hashes only, use a dummy hash for unknown IDs, and force new registrations to `PLAYER` to avoid password disclosure and self-assigned privileges.
- Design change: Added nullable `password_hash` to `users`; kept the existing relationship design.

## M2 · The question bank

- Goal: Add paginated question-set and question lists, nested choices, frozen-set rules, and safe cover uploads.
- Built: `Choice`, transaction-backed question writes, allow-listed search/sorting, and PNG/JPEG cover storage.
- Decision: Keep choices normalized and save them in the same transaction as the question, preventing partially saved questions.
- Design change: Added choice positions and a nullable cover URL while retaining the legacy `correctIndex` used by the game data.

## M3 · Sessions, scoring data, and results

- Goal: Support hosts creating games, players joining, and the Library Game Hub reading finished results.
- Built: Six-digit join codes, session lifecycle transitions, one seat per account/session, capacity and running-game checks, Chakra scores, and numeric result ranking.
- Limitation found: The migrated `Answer`, `RewardRound`, and `RewardObject` tables have seeded records, but this API does not expose live answer submission or reward-round endpoints. The API reports rank positions, not named Ninja Rank tiers.

## M4 · Automated tests and server preparation
- Dates worked: Nov 27, 2026 · Time spent: 3 hours
- Goal: Prepare a safe production start, isolate automated tests from development data, and verify CORS and test coverage.
- What I built: Added proxy-aware Helmet/CORS middleware, `DATABASE_URL`/SSL support, `_test` database isolation, Render migration/admin startup, and Jest coverage scripts.
- Evidence: `npm test` and `npm run test:coverage` pass all 24 tests across 8 suites with 89.16% line coverage; the CORS allow-list tests pass. Production rehearsal with a disposable `DATABASE_URL` returned HTTP 200 from health and logged in as the throwaway admin.
- Problem I hit: The test configuration had described a separate database but was actually using the development database; URL-based setups also need to suffix the database named in the URL.
- How I solved it: Made both connection modes select a suffixed test database when `NODE_ENV=test`; Jest setup rebuilds and seeds only that database.
- Decision I made and why: Production startup runs migrations and creates the first admin, but never runs demo seeders; secrets stay in Render's environment settings.
- Changes to my design set: Production connects through `DATABASE_URL`; `DB_SSL=true` enables TLS. CORS allows only configured origins, while `/results` continues to use its Hub key.
- What I would explain to a classmate: CORS controls browser access, not curl/Postman access; it does not replace authentication or the Hub key.

- Built: Test database isolation with a `_test` suffix, Jest/Supertest tests, HTTP CORS checks, and Render startup migrations/admin creation.
- Evidence: 19 tests pass across six test files; line coverage is 81.71%.
- Safety decision: Test setup rebuilds only the `_test` database and refuses a test wipe if the name does not end in `_test`.

## M5 · API documentation and deployment
- Dates worked: Nov 27, 2026 · Time spent: not tracked
- Goal: Document every API operation, verify Swagger UI, and prepare the Render blueprint and live smoke-test environment.
- What I built: Replaced the partial OpenAPI starter with a 31-operation reference, added public Swagger/OpenAPI routes before authentication, enabled the docs HTTP tests, and added a secret-free Render Postman environment template.
- Evidence: `npm test` and `npm run test:coverage` pass (27 tests across 9 suites; 88.41% line coverage). In the browser, Swagger login and protected `GET /auth/me` both returned 200. The Week 15 scorecard confirmed 31 documented operations and working Swagger UI; its overall check still reports K failed despite the standalone test runs passing, and N could not verify health because the Render service is not provisioned.
- Problem I hit: The starter document omitted users, question-bank, legacy-session, upload, and several gameplay routes, and included stale response examples.
- How I solved it: Matched documented paths, fields, limits, and responses against the Express routes, validators, controllers, and serializers; kept gameplay choices free of correctness data.
- Decision I made and why: Keep live credentials out of the repo and report the Render deployment as pending until the Blueprint and required environment values are configured in the account.
- Changes to my design set: The question-bank response no longer returns the redundant per-choice correctness flag; it retains the editor's `correct_index`. `sequelize-cli` is a production dependency for startup migrations.
- What I would explain to a classmate: OpenAPI is only useful when it reflects real routes; Swagger UI can test a protected route after login and JWT authorization.

- Dates worked: Nov 29, 2026 Time spent: 5 hours
- Goal: Publish an accurate, usable contract for API clients and make the service deployable.
- What I built: Completed the OpenAPI 3.0.3 paths for all API operations, served `/openapi.json` and Swagger UI, and documented the existing Render Blueprint and production startup.
- Evidence: The spec parses as YAML and the local docs routes return HTTP 200; it documents 28 operations across 21 paths.
- Decision I made and why: Keep `src/docs/openapi.yaml` as the single hand-maintained contract and generate the markdown API reference from it, so Swagger and the portfolio reference share one source.

- Built: OpenAPI source, Swagger UI, generated API reference, Render Blueprint, and production `DATABASE_URL` support with optional SSL.
- Deployment decision: Run migrations and idempotent administrator creation during startup; never seed sample accounts on production.
- Operational limits: the free service sleeps after 15 minutes idle, its database expires 30 days after creation, and uploaded files are local to the service instance.

## M6 · The SE1 portfolio and release

- Built: Technical specification, user guide, SE2 handoff, data dictionary, changelog, and six diagrams with Mermaid source.
- Release: 1.0.0, with live API at https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1.
- Documentation rule: The API reference is generated from OpenAPI; the data dictionary is generated from the migrated database and preserves authored descriptions.

## M7 · The test report

- Jest: 19 passing tests; 81.71% lines.
- Postman: 63 requests and 64 assertions pass with no failures in the automatic check.
- Contract: `GET /health`, `GET /game-info`, and authenticated-by-key `GET /results` are verified along with accounts, CORS, question sets, and sessions.

## M8 · Handoff

- Frontend and Hub teams can use the live OpenAPI/Swagger documentation at https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1/docs/.
- Highest-priority follow-up: implement server-authoritative answer submission and Chakra scoring, then complete the Reward Round API and define named Ninja Rank tiers.
- No Git commit was created for this handoff work.
