// Writes docs/data-dictionary.md from the database schema.
// Run "npm run db:migrate" first. Table and column descriptions are preserved.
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
      found.columns[`${table}.${cells[1].replace(/`/g, '')}`] = cells[cells.length - 2];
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
    const indexes = await q(`SELECT idx.relname AS name, array_agg(a.attname::text ORDER BY k.ordinality) AS cols,
        pg_get_expr(i.indpred, i.indrelid) AS predicate
      FROM pg_index i
      JOIN pg_class tbl ON tbl.oid = i.indrelid
      JOIN pg_class idx ON idx.oid = i.indexrelid
      JOIN LATERAL unnest(i.indkey) WITH ORDINALITY AS k(attnum, ordinality) ON k.attnum > 0
      JOIN pg_attribute a ON a.attrelid = tbl.oid AND a.attnum = k.attnum
      LEFT JOIN pg_constraint c ON c.conindid = i.indexrelid
      WHERE tbl.oid = '"${table}"'::regclass AND i.indisunique AND c.oid IS NULL
      GROUP BY idx.relname, pg_get_expr(i.indpred, i.indrelid)`);
    lines.push(
      `### \`${table}\``,
      '',
      `> **Purpose:** ${TABLE_PURPOSES[table] || keep.tables[table] || 'Purpose not yet documented.'}`,
      '',
      '| Column | Type | Null | Default | Keys and rules | Description |',
      '|---|---|---|---|---|---|'
    );
    for (const col of cols) {
      const type = col.len ? `${col.data_type}(${col.len})` : col.data_type;
      const rules = cons.filter((c) => c.col === col.column_name)
        .map((c) => ({ p: `PK (${c.conname})`, f: `FK ${c.def}`, u: `UNIQUE (${c.conname})`, c: `CHECK (${c.conname})` }[c.contype]))
        .filter(Boolean)
        .concat(indexes.filter((index) => index.cols.includes(col.column_name)).map((index) => (
          `UNIQUE INDEX (${index.name}${index.predicate ? ` WHERE ${index.predicate}` : ''})`
        )))
        .join('; ');
      const description = keep.columns[`${table}.${col.column_name}`] || 'Description not yet written.';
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
