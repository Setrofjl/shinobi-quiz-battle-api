# API reference: Shinobi Quiz Battle API 1.0.0

Generated from `src/docs/openapi.yaml` by `npm run docs:api`. Base URL: `/api/v1`. Try every endpoint in Swagger UI at `/api/v1/docs/`.

Every error answers `{ "error": { "code": "...", "message": "..." } }`. "Login" means the header `Authorization: Bearer <token>`.

## Hub Contract

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/health` | Is the API up, and can it reach the database? | nothing | 200, 503 |
| GET | `/game-info` | What the Hub shows about this game | nothing | 200 |
| GET | `/results` | Finished games, every player, and the podium (rule 7) | X-Hub-Key | 200, 400, 401 |

## Sessions

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/sessions` | Create a waiting game session | login | 201, 401, 403, 404 |
| GET | `/sessions/{code}` | Read session status and timing | nothing | 200, 404 |
| PATCH | `/sessions/{code}` | Start or close a session as its host | login | 200, 401, 403, 409 |
| GET | `/sessions/{code}/players` | List seated players | nothing | 200, 404 |
| POST | `/sessions/{code}/players` | Join a waiting session | login | 200, 201, 401, 409 |
| GET | `/game-session` | List game sessions using the legacy endpoint | nothing | 200, 400 |

## Gameplay

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/sessions/{code}/question` | Read the caller's current question without correctness | login | 200, 401, 403, 409 |
| POST | `/sessions/{code}/answers` | Answer the caller's current question | login | 200, 400, 401, 403, 409 |
| POST | `/sessions/{code}/rewards` | Claim an object in a reward round | login | 200, 400, 401, 403, 409 |
| GET | `/sessions/{code}/leaderboard` | Read Chakra scores and Ninja Ranks | nothing | 200, 404 |

## Question Sets

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets` | List question sets | login | 200, 401, 403 |
| POST | `/question-sets` | Create a question set | login | 201, 400, 401, 403 |
| GET | `/question-sets/{id}` | Read a question set | login | 200, 401, 403, 404 |
| PATCH | `/question-sets/{id}` | Update a question set | login | 200, 400, 401, 403, 404, 409 |
| DELETE | `/question-sets/{id}` | Delete a question set | login | 204, 401, 403, 404, 409 |
| PUT | `/question-sets/{id}/cover` | Upload a question-set cover image | login | 200, 400, 401, 403, 404, 413 |

## Questions

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets/{id}/questions` | List questions in a question set | login | 200, 401, 403, 404 |
| POST | `/question-sets/{id}/questions` | Add a question to a question set | login | 201, 400, 401, 403, 404 |
| PATCH | `/question-sets/{id}/questions/{questionId}` | Update a question and its choices | login | 200, 400, 401, 403, 404, 409 |
| DELETE | `/question-sets/{id}/questions/{questionId}` | Delete a question | login | 204, 401, 403, 404 |

## Accounts

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/auth/register` | Create a PLAYER account | nothing | 201, 400, 409 |
| POST | `/auth/login` | School ID and password in, a token out | nothing | 200, 400, 401 |
| GET | `/auth/me` | The account of the token | login | 200, 401 |

## Users

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/users` | List all accounts | login | 200, 401, 403 |
| PATCH | `/users/{id}/role` | Change an account role | login | 200, 400, 401, 403, 404 |

