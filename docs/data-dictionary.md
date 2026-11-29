# Data dictionary

Generated from the database by `npm run docs:dictionary` on 2026-11-29, then described by hand.

### `Answer`

> **Purpose:** Stores each selected response, its correctness, the selected choice, and the round.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `answerId` | integer | no | auto number | PK (Answer_pkey) | Unique identifier for a submitted answer. |
| `playerId` | integer | no |  | FK FOREIGN KEY ("playerId") REFERENCES "Player"("playerId") ON UPDATE CASCADE ON DELETE CASCADE; UNIQUE INDEX (uq_answer_player_question_round) | Player seat that submitted the answer. |
| `questionId` | integer | no |  | FK FOREIGN KEY ("questionId") REFERENCES "Question"("questionId") ON UPDATE CASCADE ON DELETE CASCADE; UNIQUE INDEX (uq_answer_player_question_round) | Question answered in this attempt. |
| `selectedIndex` | integer | no |  |  | Legacy position of the selected answer option. |
| `isCorrect` | boolean | no |  |  | Server-calculated correctness result. |
| `submittedAt` | timestamp with time zone | no |  |  | Time the answer was recorded. |
| `choiceId` | integer | yes |  | FK FOREIGN KEY ("choiceId") REFERENCES "Choice"("choiceId") ON UPDATE CASCADE ON DELETE SET NULL | Normalized choice selected; becomes null if that choice is deleted. |
| `round` | integer | no | `1` | UNIQUE INDEX (uq_answer_player_question_round) | Player's repeat-round number for this answer. |

### `Choice`

> **Purpose:** Stores the ordered answer options for each question and marks the correct option.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `choiceId` | integer | no | auto number | PK (Choice_pkey) | Unique identifier for an answer option. |
| `questionId` | integer | no |  | FK FOREIGN KEY ("questionId") REFERENCES "Question"("questionId") ON UPDATE CASCADE ON DELETE CASCADE; UNIQUE (uq_choice_question_position); UNIQUE INDEX (uq_choice_one_correct WHERE ("isCorrect" = true)) | Question this option belongs to. |
| `position` | integer | no |  | UNIQUE (uq_choice_question_position) | Display order of this option within its question. |
| `text` | character varying(255) | no |  |  | Text displayed for this answer option. |
| `isCorrect` | boolean | no |  |  | Whether this is the correct option; the partial unique index allows at most one per question. |

### `GameSession`

> **Purpose:** Stores a hosted game, its question set, join code, status, and schedule.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `sessionId` | integer | no | auto number | PK (GameSession_pkey) | Unique identifier for the game session. |
| `hostId` | integer | no |  | FK FOREIGN KEY ("hostId") REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE CASCADE | Account that created and controls the session. |
| `questionSetId` | integer | no |  | FK FOREIGN KEY ("questionSetId") REFERENCES "QuestionSet"("questionSetId") ON UPDATE CASCADE ON DELETE RESTRICT | Question set used for this game. |
| `joinCode` | character varying(20) | no |  | UNIQUE INDEX (uq_game_session_join_code) | Unique code players use to find the session. |
| `status` | character varying(20) | no |  |  | Session lifecycle state such as WAITING, RUNNING, or CLOSED. |
| `timeLimit` | integer | no |  |  | Legacy request value; runtime duration is fixed by the service. |
| `startTime` | timestamp with time zone | yes |  |  | Legacy session start timestamp retained by the original schema. |
| `endTime` | timestamp with time zone | yes |  |  | Legacy session end timestamp retained by the original schema. |
| `started_at` | timestamp with time zone | yes |  |  | Start time used by current gameplay and results. |
| `ends_at` | timestamp with time zone | yes |  |  | Ten-minute gameplay deadline. |

### `Player`

> **Purpose:** Stores one account seat in a session, including display identity, progress, and Chakra.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `playerId` | integer | no | auto number | PK (Player_pkey) | Unique identifier for a player's seat. |
| `sessionId` | integer | no |  | FK FOREIGN KEY ("sessionId") REFERENCES "GameSession"("sessionId") ON UPDATE CASCADE ON DELETE CASCADE; UNIQUE (uq_player_session_nickname); UNIQUE (uq_player_session_user); UNIQUE INDEX (uq_player_session_avatar) | Game session containing this seat. |
| `user_id` | integer | no |  | FK FOREIGN KEY (user_id) REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE CASCADE; UNIQUE (uq_player_session_user) | Account occupying this seat; unique per session. |
| `nickname` | character varying(50) | no |  | UNIQUE (uq_player_session_nickname) | Legacy player name retained for existing clients. |
| `avatar` | character varying(100) | no |  | UNIQUE INDEX (uq_player_session_avatar) | Avatar identifier, unique within a session. |
| `chakra` | integer | no | `0` |  | Current Chakra score for the seat. |
| `display_name` | character varying(50) | no |  |  | Name shown for the player in the game. |
| `current_position` | integer | yes |  |  | Current question position for this player. |
| `round` | integer | no | `1` |  | Current repeat-round number for this player. |
| `question_started_at` | timestamp with time zone | yes |  |  | Time the player's current question was started. |

### `Question`

> **Purpose:** Stores a prompt and its legacy answer index within a question set.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `questionId` | integer | no | auto number | PK (Question_pkey) | Unique identifier for the question. |
| `questionSetId` | integer | no |  | FK FOREIGN KEY ("questionSetId") REFERENCES "QuestionSet"("questionSetId") ON UPDATE CASCADE ON DELETE CASCADE | Question set containing this question. |
| `text` | text | no |  |  | Prompt presented to the player. |
| `type` | character varying(30) | no |  |  | Question type label supplied by the host. |
| `correctIndex` | integer | no |  |  | Legacy answer index derived from the correct Choice. |
| `timeLimit` | integer | no |  |  | Per-question time value stored with the question. |
| `position` | integer | yes |  |  | Ordering position of the question in its set. |

### `QuestionSet`

> **Purpose:** Stores a host-owned quiz collection and its optional cover image URL.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `questionSetId` | integer | no | auto number | PK (QuestionSet_pkey) | Unique identifier for the question set. |
| `hostId` | integer | no |  | FK FOREIGN KEY ("hostId") REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE CASCADE | Host account that owns this set. |
| `title` | character varying(100) | no |  |  | Display title for the set. |
| `subject` | character varying(100) | no |  |  | Subject label used to categorize the set. |
| `cover_url` | character varying(255) | yes |  |  | Optional URL path for the uploaded cover image. |

### `RewardObject`

> **Purpose:** Legacy reward-object rows retained by the original schema.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `rewardId` | integer | no |  | PK (RewardObject_pkey) | Legacy reward-object identifier. |
| `rewardRoundId` | integer | no |  | FK FOREIGN KEY ("rewardRoundId") REFERENCES "RewardRound"("rewardRoundId") ON UPDATE CASCADE ON DELETE CASCADE | Legacy reward round containing this object. |
| `objectType` | character varying(20) | no |  |  | Legacy reward-object type label. |
| `chakraChange` | integer | no |  |  | Legacy Chakra amount associated with the object. |

### `RewardRound`

> **Purpose:** Legacy reward-round rows retained by the original schema.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `rewardRoundId` | integer | no |  | PK (RewardRound_pkey) | Legacy reward-round identifier. |
| `playerId` | integer | no |  | FK FOREIGN KEY ("playerId") REFERENCES "Player"("playerId") ON UPDATE CASCADE ON DELETE CASCADE | Player associated with the legacy reward round. |
| `duration` | integer | no |  |  | Legacy reward-round duration value. |
| `chakraEarned` | integer | no |  |  | Legacy Chakra total earned in the round. |

### `reward_rounds`

> **Purpose:** Stores gameplay reward rounds, their available objects, claim time, and Chakra delta.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `id` | uuid | no |  | PK (reward_rounds_pkey) | Unique identifier for the gameplay reward round. |
| `player_id` | integer | no |  | FK FOREIGN KEY (player_id) REFERENCES "Player"("playerId") ON UPDATE CASCADE ON DELETE CASCADE | Player who earned the reward round. |
| `answer_id` | integer | no |  | UNIQUE (reward_rounds_answer_id_key); FK FOREIGN KEY (answer_id) REFERENCES "Answer"("answerId") ON UPDATE CASCADE ON DELETE CASCADE | Correct answer that created this reward round; only one round per answer. |
| `objects` | jsonb | no |  |  | Server-generated reward objects and their Chakra values. |
| `started_at` | timestamp with time zone | no |  |  | Start time used to enforce the reward window. |
| `claimed_at` | timestamp with time zone | yes |  |  | Time the player claimed an object, if claimed. |
| `chakra_delta` | integer | yes |  |  | Chakra change applied for the claimed object. |

### `users`

> **Purpose:** Stores account identity, role, and the optional bcrypt password hash.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `user_id` | integer | no | auto number | PK (users_pkey) | Unique identifier for the account. |
| `school_id` | character varying(30) | no |  | UNIQUE (users_school_id_key) | School-issued account identifier used for login. |
| `full_name` | character varying(100) | no |  |  | Account holder's display name. |
| `email` | character varying(100) | no |  | UNIQUE (users_email_key) | Unique account email address. |
| `role` | character varying(20) | no |  |  | Authorization role: PLAYER, HOST, or ADMIN. |
| `password_hash` | character varying(60) | yes |  |  | Nullable bcrypt hash; null for legacy accounts without a password. |

