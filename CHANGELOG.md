# Changelog

All notable changes, newest first.

## [1.0.0] - SE1 final

### Added
- Technical specification, data dictionary, API reference, user guide and SE2 handoff in `docs/`.
- Six diagrams in `docs/diagrams/`, updated to match the code.
- `docs:dictionary` and `docs:api` scripts that generate the data dictionary and API reference.
- Portfolio links and the completed development journey in the README.

### Changed
- Documentation now describes the system as built, not the Week 6 design.
- Package version and API documentation version are 1.0.0.

### Notes
- Live API: https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1
- Tests: 24 passing, 88.41% line coverage.
- Release check: A–O passed (54 passed, 0 failed); Postman ran 102 requests, 103 tests, 0 failed.
- The check reports a non-failing G warning: 10 of 15 existing commit messages use a conventional type prefix.

## Week 15 — OpenAPI documentation

### Added
- OpenAPI 3.0.3 specification, machine-readable `/openapi.json`, and interactive Swagger UI at `/docs/`.

The Render Blueprint and production startup are recorded under Week 14.

## Week 14 — Gameplay, tests, and production preparation

### Added
- Ten-minute sessions, player-specific question progress, round-based answers, timed reward claims, Chakra scoring, Ninja Ranks, and completed-game Hub results.
- Jest unit and HTTP tests, test-database isolation, CORS allow-list behavior, and coverage reporting.

### Changed
- Helmet and proxy-aware configuration protect the API; production uses `DATABASE_URL` and optional PostgreSQL SSL.

## Week 13 — Question bank

### Added
- Host-owned question sets with paginated listing, nested normalized choices, transactional question writes, and PNG/JPEG cover uploads.
- Frozen question sets after they are used by a game.

## Week 12 — Accounts and roles

### Added
- Password registration and login, bearer JWT authentication, current-account lookup, admin user listing, and role changes.
- Password hashes, seeded demo users, and authorization guards.

## Weeks 10–11 — API and database foundation

### Added
- Express API, PostgreSQL/Sequelize schema and migrations, seed data, game/session endpoints, and Library Game Hub contract endpoints.
- Request validation and consistent API error responses.
