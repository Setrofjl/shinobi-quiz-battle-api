# API reference: SHINOBI-QUIZ-BATTLE-API 1.0.0

Generated from `src/docs/openapi.yaml` by `npm run docs:api`.
Live API: https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1
Interactive docs: https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1/docs/
Local base URL: `http://localhost:3001/api/v1`.

Every error answers `{ "error": { "code": "...", "message": "..." } }`. "Login" means the header `Authorization: Bearer <token>`.

## Hub Contract

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/health` | Is the API up, and can it reach the database? | nothing | 200, 503 |
| GET | `/game-info` | What the Hub shows about this game | nothing | 200 |
| GET | `/results` | Finished games, every player, and the podium (rule 7) | X-Hub-Key | 200, 400, 401 |

## Accounts

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/auth/register` | Create a PLAYER account | nothing | 201, 400, 409 |
| POST | `/auth/login` | School ID and password in, a token out | nothing | 200, 400, 401 |
| GET | `/auth/me` | The account of the token | login | 200, 401 |

## Users

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/users` | List all user accounts | login | 200, 401, 403 |
| PATCH | `/users/{id}/role` | Change a user's role | login | 200, 400, 401, 403, 404 |

## Question Sets

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets` | List question sets accessible to the signed-in host or administrator | login | 200, 401, 403 |
| POST | `/question-sets` | Create a question set | login | 201, 400, 401, 403 |
| GET | `/question-sets/{id}` | Get a question set | login | 200, 401, 403, 404 |
| PATCH | `/question-sets/{id}` | Update a question set's title or subject | login | 200, 400, 401, 403, 404, 409 |
| DELETE | `/question-sets/{id}` | Delete a question set | login | 204, 401, 403, 404, 409 |
| PUT | `/question-sets/{id}/cover` | Upload a question-set cover image | login | 200, 400, 401, 403, 404, 409, 413 |

## Questions

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets/{id}/questions` | List questions in a question set | login | 200, 401, 403, 404 |
| POST | `/question-sets/{id}/questions` | Add a question to a question set | login | 201, 400, 401, 403, 404, 409 |
| PATCH | `/question-sets/{id}/questions/{questionId}` | Update a question | login | 200, 400, 401, 403, 404, 409 |
| DELETE | `/question-sets/{id}/questions/{questionId}` | Delete a question | login | 204, 401, 403, 404, 409 |

## Sessions

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/sessions` | Create a game session | login | 201, 400, 401, 403, 404, 409 |
| GET | `/sessions/{code}` | Get a game session by its join code | nothing | 200, 400, 404 |
| PATCH | `/sessions/{code}` | Change a session's status | login | 200, 400, 401, 403, 404, 409 |

## Players

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/sessions/{code}/players` | List players in a session | nothing | 200, 400, 404 |
| POST | `/sessions/{code}/players` | Join a session as a player | login | 200, 201, 400, 401, 404, 409 |

## Game Session

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/game-session` | List game sessions | nothing | 200, 400 |

