// Loads .env once and fails fast when a required key is missing.
require('dotenv').config({ quiet: true });

const databaseUrl = process.env.DATABASE_URL;
const databaseKeys = databaseUrl ? [] : ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const REQUIRED = [...databaseKeys, 'HUB_API_KEY', 'JWT_SECRET', 'JWT_EXPIRES_IN'];
const missing = REQUIRED.filter((key) => !process.env[key]);
const nodeEnv = process.env.NODE_ENV || 'development';

const originalDatabaseName = process.env.DB_NAME ||
  (databaseUrl ? decodeURIComponent(new URL(databaseUrl).pathname.slice(1)) : undefined);
const databaseName = nodeEnv === 'test' && originalDatabaseName
  ? `${originalDatabaseName}_test`
  : originalDatabaseName;
const activeDatabaseUrl = databaseUrl && nodeEnv === 'test'
  ? (() => {
    const url = new URL(databaseUrl);
    url.pathname = `/${databaseName}`;
    return url.toString();
  })()
  : databaseUrl;

if (missing.length > 0) {
  throw new Error(
    `Missing required .env keys: ${missing.join(', ')}. ` +
      'Copy .env.example to .env and fill in your own values.'
  );
}

module.exports = {
  nodeEnv,
  port: Number(process.env.PORT) || 3001,
  hubApiKey: process.env.HUB_API_KEY,
  corsOrigins: (process.env.CORS_ORIGINS || '').split(',').map((origin) => origin.trim()).filter(Boolean),
  databaseUrl: activeDatabaseUrl,
  dbSsl: process.env.DB_SSL === 'true',
  bcryptRounds: 10,
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN,
  },
  db: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    name: databaseName,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    url: activeDatabaseUrl,
  },
};
