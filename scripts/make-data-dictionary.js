// Writes docs/data-dictionary.md from the migrated database and preserves
// existing descriptions, so the output stays aligned with the actual schema.
const fs = require('fs');
const path = require('path');
const { QueryTypes } = require('sequelize');
const { sequelize } = require('../src/models');

const OUT = path.join(__dirname, '..', 'docs', 'data-dictionary.md');
const TABLE_PURPOSES = {
  Answer: 'Stores each selected response, its correctness, the selected choice, and the round.',
  Choice: 'Stores the ordered answer options for each question and marks the correct option.',
  GameSession: 'Stores a hosted game, its question set, join code, status, and schedule.',
  Player: 'Stores one account seat in a session, including display identity, progress, and Chakra.',
  Question: 'Stores a prompt and its legacy answer index within a question set.',
  QuestionSet: 'Stores a host-owned quiz collection and its optional cover image URL.',
  RewardObject: 'Legacy reward-object rows retained by the original schema.',
  RewardRound: 'Legacy reward-round rows retained by the original schema.',
  reward_rounds: 'Stores gameplay reward rounds, their available objects, claim time, and Chakra delta.',
  users: 'Stores account identity, role, and the optional bcrypt password hash.',
};
const q = (sql) => sequelize.query(sql, { type: QueryTypes.SELECT });

const descriptions = {
  Answer: {
    answerId: 'Unique identifier for this submitted answer.',
    playerId: 'Player seat that submitted the answer.',
    questionId: 'Question this answer responds to.',
    selectedIndex: 'Zero-based index selected from the question choices.',
    isCorrect: 'Whether the selected choice matches the correct choice.',
    submittedAt: 'Timestamp when the answer was submitted.',
  },
  Choice: {
    choiceId: 'Unique identifier for this answer choice.',
    questionId: 'Question that owns this choice.',
    position: 'Zero-based display order within the question.',
    text: 'Text displayed for this answer choice.',
    isCorrect: "Whether this is the question's correct choice.",
  },
  GameSession: {
    sessionId: 'Unique identifier for this hosted game session.',
    hostId: 'Account that hosts the session.',
    questionSetId: 'Question set played in the session.',
    joinCode: 'Code players use to find and join the session.',
    status: 'Session lifecycle state: WAITING, RUNNING, or CLOSED.',
    timeLimit: 'Configured time limit for the session.',
    startTime: 'Time the host started the session, if started.',
    endTime: 'Time the host closed the session, if ended.',
  },
  Player: {
    playerId: 'Unique identifier for a player seat.',
    sessionId: 'Game session containing this seat.',
    user_id: 'Account occupying this seat.',
    nickname: 'Player name shown in the game and results.',
    avatar: 'Avatar identifier stored for the player.',
    chakra: 'Player score, represented as Chakra points.',
  },
  Question: {
    questionId: 'Unique identifier for this question.',
    questionSetId: 'Question set that contains this question.',
    text: 'Question prompt displayed to players.',
    type: 'Question format used by the client.',
    correctIndex: 'Zero-based index of the correct choice.',
    timeLimit: 'Allowed answer time for this question.',
    position: 'Optional zero-based order within the question set.',
  },
  QuestionSet: {
    questionSetId: 'Unique identifier for the question set.',
    hostId: 'Account that owns and manages the set.',
    title: 'Title shown to hosts and players.',
    subject: 'Subject or topic assigned to the set.',
    cover_url: 'Optional public URL for the uploaded cover image.',
  },
  RewardObject: {
    rewardId: 'Unique identifier for this reward object.',
    rewardRoundId: 'Reward round that contains this object.',
    objectType: 'Kind of object selected or collected in the round.',
    chakraChange: 'Chakra points gained or lost from this object.',
  },
  RewardRound: {
    rewardRoundId: 'Unique identifier for this reward-round record.',
    playerId: 'Player seat participating in the round.',
    duration: 'Recorded duration of the reward round.',
    chakraEarned: 'Chakra points recorded as earned in the round.',
  },
  users: {
    user_id: 'Unique identifier for the account.',
    school_id: 'School identifier used to register and log in.',
    full_name: "Account holder's display name.",
    email: 'Email address associated with the account.',
    role: 'Permission role, such as PLAYER, HOST, or ADMIN.',
    password_hash: 'Bcrypt password hash; never the original password.',
  },
};
const tableDescriptions = {
  Answer: 'One answer submitted by a player for a question.',
  Choice: 'One selectable answer option belonging to a question.',
  GameSession: 'A hosted game instance with a join code and lifecycle state.',
  Player: "A player's seat and score in a game session.",
  Question: 'A prompt and answer key in a question set.',
  QuestionSet: 'A host-owned collection of questions and optional cover image.',
  RewardObject: 'A collectible or penalty object recorded for a reward round.',
  RewardRound: "A player's recorded reward activity and Chakra result.",
  users: 'An account with a school identity, login hash, and permission role.',
};

// "| table.column | ... | description |" lines of the old file, by table.column.
function oldDescriptions() {
  if (!fs.existsSync(OUT)) return { tables: {}, columns: {} };
  const found = { tables: {}, columns: {} };
  let table = null;
  for (const line of fs.readFileSync(OUT, 'utf8').split('\n')) {
    const heading = line.match(/^### `([^`]+)`/);
    if (heading) table = heading[1];
    const purpose = line.match(/^> \*\*Purpose:\*\* (.+)$/);
    if (table && purpose) found.tables[table] = purpose[1];
    const cells = line.split('|').map((c) => c.trim());
    if (table && cells.length > 7 && cells[1].startsWith('`')) {
      const description = cells[cells.length - 2];
      if (description && !/\[Your |CHANGE_ME|TODO/.test(description)) {
        found[`${table}.${cells[1].replace(/`/g, '')}`] = description;
      }
    }
  }
  return found;
}

async function main() {
  const keep = oldDescriptions();
  const tables = (await q(`SELECT tablename AS name FROM pg_tables WHERE schemaname = 'public'
    AND tablename NOT IN ('SequelizeMeta', 'SequelizeData') ORDER BY tablename`)).map((t) => t.name);
  const lines = ['# Data dictionary', '', `Generated from the database by \`npm run docs:dictionary\` on ${new Date().toISOString().slice(0, 10)}, then described by hand.`, ''];
  for (const table of tables) {
    const cols = await q(`SELECT column_name, data_type, character_maximum_length AS len, is_nullable, column_default
      FROM information_schema.columns WHERE table_schema = 'public' AND table_name = '${table}' ORDER BY ordinal_position`);
    const cons = await q(`SELECT c.conname, c.contype, pg_get_constraintdef(c.oid) AS def, a.attname AS col
      FROM pg_constraint c JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY (c.conkey)
      WHERE c.conrelid = '"${table}"'::regclass`);
    lines.push(`### \`${table}\``, '', tableDescriptions[table] || `Database records for ${table}.`, '', '| Column | Type | Null | Default | Keys and rules | Description |', '|---|---|---|---|---|---|');
    for (const col of cols) {
      const type = col.len ? `${col.data_type}(${col.len})` : col.data_type;
      const rules = cons.filter((c) => c.col === col.column_name)
        .map((c) => ({ p: `PK (${c.conname})`, f: `FK ${c.def}`, u: `UNIQUE (${c.conname})`, c: `CHECK (${c.conname})` }[c.contype]))
        .filter(Boolean)
        .concat(indexes.filter((index) => index.cols.includes(col.column_name)).map((index) => (
          `UNIQUE INDEX (${index.name}${index.predicate ? ` WHERE ${index.predicate}` : ''})`
        )))
        .join('; ');
      const description = keep[`${table}.${col.column_name}`] ||
        (descriptions[table] && descriptions[table][col.column_name]) ||
        `Stored ${col.column_name} value for this ${table} record.`;
      let def = col.column_default || '';
      if (def.startsWith('nextval(')) def = 'auto number';
      else if (def) def = `\`${def.replace(/::[\w ]+/g, '').replace(/\|/g, '/')}\``;
      lines.push(`| \`${col.column_name}\` | ${type} | ${col.is_nullable === 'YES' ? 'yes' : 'no'} | ${def} | ${rules} | ${description} |`);
    }
    lines.push('');
  }
  fs.writeFileSync(OUT, `${lines.join('\n')}\n`);
  console.log(`Wrote ${OUT}: ${tables.length} tables.`);
}

main().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(() => sequelize.close());
