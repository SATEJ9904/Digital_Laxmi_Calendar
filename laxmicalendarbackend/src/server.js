const app = require('./app');
const config = require('./config/env');
const connectDb = require('./config/db');
const { ensureUploadDirs } = require('./services/storageService');

async function start() {
  ensureUploadDirs();
  await connectDb();
  app.listen(config.port, () => {
    console.log(`[server] listening on http://localhost:${config.port}`);
  });
}

start().catch((err) => {
  console.error('[server] failed to start:', err);
  process.exit(1);
});
