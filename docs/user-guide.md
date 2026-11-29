# User guide: Shinobi Quiz Battle API

Base URL: `https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1`. Try requests in [Swagger UI](https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1/docs/); for local development use `http://localhost:3001/api/v1`.

Protected requests require `Authorization: Bearer <token>`. Register and log in using the JSON field names shown below. The error response shape is `{ "error": { "code": "...", "message": "...", "details": [] } }`.

## Players

1. **Register:** `POST /auth/register` with `school_id`, `full_name`, `email`, and `password`. New accounts are always created as `PLAYER`. Errors: 400 `VALIDATION_FAILED`; duplicate school ID or email returns 409.
2. **Log in:** `POST /auth/login` with `school_id` and `password`. Save the returned `token` for this app session and send it as a bearer token. Errors: 400 `VALIDATION_FAILED`; 401 `INVALID_CREDENTIALS` (same response for unknown IDs and incorrect passwords).
3. **Join:** `POST /sessions/{code}/players` with a token and `{ "display_name": "Kushina", "avatar": "kushina" }`. A new seat returns 201; a returning account gets its existing seat and Chakra with 200. Errors: 400 `VALIDATION_FAILED`; 401 `AUTH_REQUIRED`; 404 `SESSION_NOT_FOUND`; 409 `ALREADY_IN_GAME`, `SESSION_NOT_JOINABLE`, `SESSION_FULL`, or `AVATAR_TAKEN`.
4. **Answer:** After the host starts the game, call `GET /sessions/{code}/question` for your current question, then `POST /sessions/{code}/answers` with `{ "question_id": 1, "choice_id": 2 }`. The server hides correctness in the question response and advances your own question position after submission. Errors include 403 `FORBIDDEN`, 400 `INVALID_CHOICE`, and 409 `SESSION_NOT_RUNNING`, `SESSION_ENDED`, `NO_CURRENT_QUESTION`, `NOT_CURRENT_QUESTION`, or `ANSWER_ALREADY_SUBMITTED`.
5. **See scores:** `GET /sessions/{code}/leaderboard?limit=10` returns Chakra totals and Ninja Ranks; `GET /sessions/{code}` returns session status and timing. These reads are public by join code. A player counts as completed for Hub results after being seated when the game ends and answering at least one question.

Correct answers may create a five-second reward round. Claim one of its server-provided objects with `POST /sessions/{code}/rewards`, sending only `reward_round_id` and `object_id`. A late claim earns zero Chakra; sending a second claim returns 409 `REWARD_ALREADY_CLAIMED`.

## Hosts

1. **Build a question set:** Use `POST /question-sets` with a bearer token and `{ "title": "Shinobi Basics", "subject": "General Knowledge" }`. Manage sets with `GET /question-sets`, `GET /question-sets/{id}`, `PATCH /question-sets/{id}`, and `DELETE /question-sets/{id}`. The authenticated host owns the set. Errors: 400 `VALIDATION_FAILED`; 401 `AUTH_REQUIRED`; 403 `FORBIDDEN`; 404 `QUESTION_SET_NOT_FOUND`; 409 `QUESTION_SET_IN_USE`.
2. **Add questions and choices:** `POST /question-sets/{id}/questions` with `text`, `type`, `timeLimit`, and a `choices` array of 2–8 `{ "text": "...", "isCorrect": false }` entries. Exactly one choice must be correct. Read or edit content through `GET`, `PATCH`, and `DELETE /question-sets/{id}/questions/{questionId}`. Errors: 400 `VALIDATION_FAILED`; 403 `FORBIDDEN`; 404 `QUESTION_SET_NOT_FOUND` or `QUESTION_NOT_FOUND`.
3. **Upload a cover:** `PUT /question-sets/{id}/cover` as multipart form-data with one `cover` file. Only PNG/JPEG images up to 1 MB are accepted. Errors: 400 `COVER_REQUIRED` or `INVALID_FILE_TYPE`; 413 `FILE_TOO_LARGE`.
4. **Create and run a game:** `POST /sessions` with `{ "questionSetId": 1, "timeLimit": 600 }`. The server returns a six-digit join code and creates a `WAITING` game. Share the code with players. Start or close with `PATCH /sessions/{code}` and `{ "status": "RUNNING" }` or `{ "status": "CLOSED" }`; starting requires at least one question. The actual running time is fixed at ten minutes; `timeLimit` is retained for compatibility. Errors: 400 `VALIDATION_FAILED`; 401 `AUTH_REQUIRED`; 403 `FORBIDDEN`; 404 `QUESTION_SET_NOT_FOUND` or `SESSION_NOT_FOUND`; 409 `SESSION_HAS_NO_QUESTIONS` or `INVALID_SESSION_TRANSITION`.
5. **Monitor the lobby:** `GET /sessions/{code}/players` lists joined players. `GET /sessions/{code}` shows the public session status.

Hosts can manage their own question sets and sessions. Admins can manage all question sets and sessions. An account may only occupy one active game at a time; each avatar can be selected once per session.

## Admins

Use an administrator bearer token:

- `GET /users` lists accounts. Errors: 401 `AUTH_REQUIRED`; 403 `FORBIDDEN`.
- `PATCH /users/{id}/role` with `{ "role": "HOST" }` changes an account role. Valid roles are `PLAYER`, `HOST`, and `ADMIN`. Errors: 400 `VALIDATION_FAILED`; 401 `AUTH_REQUIRED`; 403 `FORBIDDEN`; 404 `USER_NOT_FOUND`; 409 `CANNOT_CHANGE_OWN_ROLE`.

On a new Render deployment, configure `ADMIN_SCHOOL_ID` and `ADMIN_PASSWORD` for the startup administrator. Registration alone cannot create an administrator.

## The Library Game Hub

Send `GET /results` with `X-Hub-Key: <configured HUB_API_KEY>`. Optionally add `?since=<ISO-8601 timestamp>` to filter by game end time. The response includes only ended games, each with player scores, completion flags, ranks, and podium. Errors: 400 `INVALID_SINCE` for an unparseable `since`; 401 `HUB_KEY_REQUIRED` for a missing or incorrect key.

## When something goes wrong

| HTTP status | Common code(s) | Cause | Fix |
|---|---|---|---|
| 400 | `VALIDATION_FAILED`, `INVALID_SINCE`, `INVALID_CHOICE`, `INVALID_REWARD_OBJECT`, `INVALID_FILE_TYPE` | Missing/invalid fields, an unparseable results filter, a choice that does not belong to the question, a reward object that does not belong to its round, or a non-PNG/JPEG upload. | Check field names and formats; send valid IDs and a supported image. |
| 401 | `AUTH_REQUIRED`, `INVALID_CREDENTIALS`, `HUB_KEY_REQUIRED` | Missing/expired/invalid bearer token, invalid login, or missing/incorrect Hub key. | Log in again and send the required header. |
| 403 | `FORBIDDEN` | The account is authenticated but lacks the required role, owns another host's set/session, or is not seated in the game. | Use the correct role/account or join the session first. |
| 404 | `SESSION_NOT_FOUND`, `QUESTION_SET_NOT_FOUND`, `QUESTION_NOT_FOUND`, `USER_NOT_FOUND` | The requested resource does not exist or the join code/ID is wrong. | Confirm the ID or ask the host for the current join code. |
| 409 | `SESSION_NOT_RUNNING`, `SESSION_ENDED`, `ANSWER_ALREADY_SUBMITTED`, `AVATAR_TAKEN`, `SESSION_FULL`, `QUESTION_SET_IN_USE` | The request conflicts with current game state or a uniqueness rule. | Refresh session state, avoid resubmitting an answer, choose an unused avatar, or wait for an available game. |
| 413 | `FILE_TOO_LARGE` | Cover file exceeds 1 MB. | Resize the image to 1 MB or less and upload again. |

Unexpected server failures return 500 with a generic error body. If the API does not respond, allow time for a sleeping free Render service to wake and check its health endpoint: `GET /health`.
