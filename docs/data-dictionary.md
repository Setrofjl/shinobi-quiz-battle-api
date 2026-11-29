# Data dictionary

Generated from the database by `npm run docs:dictionary` on 2026-11-29, then described by hand.

### `Answer`

One answer submitted by a player for a question.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `answerId` | integer | no |  | ; PK | Unique identifier for this submitted answer. |
| `playerId` | integer | no |  | ; FK FOREIGN KEY ("playerId") REFERENCES "Player"("playerId") ON UPDATE CASCADE ON DELETE CASCADE | Player seat that submitted the answer. |
| `questionId` | integer | no |  | ; FK FOREIGN KEY ("questionId") REFERENCES "Question"("questionId") ON UPDATE CASCADE ON DELETE CASCADE | Question this answer responds to. |
| `selectedIndex` | integer | no |  |  | Zero-based index selected from the question choices. |
| `isCorrect` | boolean | no |  |  | Whether the selected choice matches the correct choice. |
| `submittedAt` | timestamp with time zone | no |  |  | Timestamp when the answer was submitted. |

### `Choice`

One selectable answer option belonging to a question.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `choiceId` | integer | no | auto number | ; PK | Unique identifier for this answer choice. |
| `questionId` | integer | no |  | ; FK FOREIGN KEY ("questionId") REFERENCES "Question"("questionId") ON UPDATE CASCADE ON DELETE CASCADE; UNIQUE (uq_choice_question_position) | Question that owns this choice. |
| `position` | integer | no |  | ; UNIQUE (uq_choice_question_position) | Zero-based display order within the question. |
| `text` | character varying(255) | no |  |  | Text displayed for this answer choice. |
| `isCorrect` | boolean | no |  |  | Whether this is the question's correct choice. |

### `GameSession`

A hosted game instance with a join code and lifecycle state.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `sessionId` | integer | no | auto number | ; PK | Unique identifier for this hosted game session. |
| `hostId` | integer | no |  | ; FK FOREIGN KEY ("hostId") REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE CASCADE | Account that hosts the session. |
| `questionSetId` | integer | no |  | ; FK FOREIGN KEY ("questionSetId") REFERENCES "QuestionSet"("questionSetId") ON UPDATE CASCADE ON DELETE RESTRICT | Question set played in the session. |
| `joinCode` | character varying(20) | no |  |  | Code players use to find and join the session. |
| `status` | character varying(20) | no |  |  | Session lifecycle state: WAITING, RUNNING, or CLOSED. |
| `timeLimit` | integer | no |  |  | Configured time limit for the session. |
| `startTime` | timestamp with time zone | yes |  |  | Time the host started the session, if started. |
| `endTime` | timestamp with time zone | yes |  |  | Time the host closed the session, if ended. |

### `Player`

A player's seat and score in a game session.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `playerId` | integer | no | auto number | ; PK | Unique identifier for a player seat. |
| `sessionId` | integer | no |  | ; FK FOREIGN KEY ("sessionId") REFERENCES "GameSession"("sessionId") ON UPDATE CASCADE ON DELETE CASCADE; UNIQUE (uq_player_session_nickname); UNIQUE (uq_player_session_user) | Game session containing this seat. |
| `user_id` | integer | no |  | ; FK REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE CASCADE; UNIQUE (uq_player_session_user) | Account occupying this seat. |
| `nickname` | character varying(50) | no |  | ; UNIQUE (uq_player_session_nickname) | Player name shown in the game and results. |
| `avatar` | character varying(100) | no |  |  | Avatar identifier stored for the player. |
| `chakra` | integer | no | `0` |  | Player score, represented as Chakra points. |

### `Question`

A prompt and answer key in a question set.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `questionId` | integer | no | auto number | ; PK | Unique identifier for this question. |
| `questionSetId` | integer | no |  | ; FK FOREIGN KEY ("questionSetId") REFERENCES "QuestionSet"("questionSetId") ON UPDATE CASCADE ON DELETE CASCADE | Question set that contains this question. |
| `text` | text | no |  |  | Question prompt displayed to players. |
| `type` | character varying(30) | no |  |  | Question format used by the client. |
| `correctIndex` | integer | no |  |  | Zero-based index of the correct choice. |
| `timeLimit` | integer | no |  |  | Allowed answer time for this question. |
| `position` | integer | yes |  |  | Optional zero-based order within the question set. |

### `QuestionSet`

A host-owned collection of questions and optional cover image.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `questionSetId` | integer | no | auto number | ; PK | Unique identifier for the question set. |
| `hostId` | integer | no |  | ; FK FOREIGN KEY ("hostId") REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE CASCADE | Account that owns and manages the set. |
| `title` | character varying(100) | no |  |  | Title shown to hosts and players. |
| `subject` | character varying(100) | no |  |  | Subject or topic assigned to the set. |
| `cover_url` | character varying(255) | yes |  |  | Optional public URL for the uploaded cover image. |

### `RewardObject`

A collectible or penalty object recorded for a reward round.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `rewardId` | integer | no |  | ; PK | Unique identifier for this reward object. |
| `rewardRoundId` | integer | no |  | ; FK FOREIGN KEY ("rewardRoundId") REFERENCES "RewardRound"("rewardRoundId") ON UPDATE CASCADE ON DELETE CASCADE | Reward round that contains this object. |
| `objectType` | character varying(20) | no |  |  | Kind of object selected or collected in the round. |
| `chakraChange` | integer | no |  |  | Chakra points gained or lost from this object. |

### `RewardRound`

A player's recorded reward activity and Chakra result.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `rewardRoundId` | integer | no |  | ; PK | Unique identifier for this reward-round record. |
| `playerId` | integer | no |  | ; FK FOREIGN KEY ("playerId") REFERENCES "Player"("playerId") ON UPDATE CASCADE ON DELETE CASCADE | Player seat participating in the round. |
| `duration` | integer | no |  |  | Recorded duration of the reward round. |
| `chakraEarned` | integer | no |  |  | Chakra points recorded as earned in the round. |

### `users`

An account with a school identity, login hash, and permission role.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `user_id` | integer | no | auto number | ; PK | Unique identifier for the account. |
| `school_id` | character varying(30) | no |  | ; UNIQUE (users_school_id_key) | School identifier used to register and log in. |
| `full_name` | character varying(100) | no |  |  | Account holder's display name. |
| `email` | character varying(100) | no |  | ; UNIQUE (users_email_key) | Email address associated with the account. |
| `role` | character varying(20) | no |  |  | Permission role, such as PLAYER, HOST, or ADMIN. |
| `password_hash` | character varying(60) | yes |  |  | Bcrypt password hash; never the original password. |

