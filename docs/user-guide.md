# Shinobi Quiz Battle API user guide

Base URL: https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1. Interactive API docs: https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1/docs/. Protected requests use `Authorization: Bearer <token>`.

## Players

1. Register with `POST /auth/register`, providing `school_id`, `full_name`, `email`, and `password`. A successful registration is a `PLAYER` account (`201`).
2. Log in with `POST /auth/login`; keep the returned token securely in the client and send it as a bearer token. Check the current identity with `GET /auth/me`.
3. Join a waiting session with `POST /sessions/{code}/players` and a nickname. A new seat returns `201`; rejoining with the same account returns its existing seat (`200`) and score.
4. See the session and its seats with `GET /sessions/{code}` and `GET /sessions/{code}/players`. The host controls whether the session is waiting, running, or closed.
5. After a host closes a session, completed-game results are available to the Library Game Hub, not through a player answer API. This API build has no route for submitting answers or playing reward rounds. A completed result is based on the stored completion value; numeric rank is ordered by score, ties share a rank, and incomplete players have no rank.

## Hosts

1. Log in as a `HOST`. Create a set with `POST /question-sets`, then create questions with `POST /question-sets/{id}/questions`; each question must have exactly one correct choice. Read or update sets using the matching `/question-sets` endpoints.
2. Create a session with `POST /sessions` and a question-set ID. Share the returned six-digit `joinCode`.
3. Start it with `PATCH /sessions/{code}` and `{"status":"RUNNING"}`. Close it with `{"status":"CLOSED"}`; only a closed session with an end time is included in Hub results.
4. Cover uploads use `PUT /question-sets/{id}/cover`, multipart field `cover`, PNG or JPEG up to 1 MB. Files are not durable across service restarts.

## Admins

Administrators can list accounts with `GET /users` and change roles with `PATCH /users/{id}/role`. New registrations cannot assign themselves privileged roles. On a Render deployment, the first administrator is created from the dashboard's `ADMIN_SCHOOL_ID` and `ADMIN_PASSWORD` values during startup if the account does not already exist. An admin cannot change their own role (`409`).

## The Library Game Hub

Send `GET /results` with the `X-Hub-Key` header configured for the service. Missing or incorrect keys return `401`. An optional valid ISO date-time in `?since=` filters games by their end time; an invalid date returns `400`. Each result includes the session code, start/end timestamps, player scores/completion/ranks, and a podium of completed top-three players.

## When something goes wrong

Errors use `{ "error": { "code": "...", "message": "...", "details": [] } }` (the details array is included for field validation). Common responses:

| Status | Example codes | Meaning |
|---|---|---|
| 400 | `VALIDATION_FAILED`, `INVALID_JSON` | Fix the request fields, date, or JSON body. |
| 401 | `AUTH_REQUIRED`, `INVALID_CREDENTIALS`, `HUB_KEY_REQUIRED` | Log in again or provide the correct Hub key. |
| 403 | `FORBIDDEN` | The account is authenticated but lacks the required role or ownership. |
| 404 | `SESSION_NOT_FOUND`, `QUESTION_SET_NOT_FOUND` | Check the URL, join code, or resource ID. |
| 409 | `SESSION_FULL`, `SESSION_ENDED`, `ALREADY_IN_GAME`, `QUESTION_SET_IN_USE`, `SCHOOL_ID_TAKEN` | The requested change conflicts with current game or database state. |
| 413 | `FILE_TOO_LARGE` | Use an image no larger than 1 MB. |
