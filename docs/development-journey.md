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

- Built: Test database isolation with a `_test` suffix, Jest/Supertest tests, HTTP CORS checks, and Render startup migrations/admin creation.
- Evidence: 19 tests pass across six test files; line coverage is 81.71%.
- Safety decision: Test setup rebuilds only the `_test` database and refuses a test wipe if the name does not end in `_test`.

## M5 · API documentation and deployment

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
