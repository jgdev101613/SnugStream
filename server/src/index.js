/**
 * index.js: server entry point.
 *   1. open SQLite + load data into memory   2. build the Express app   3. attach WebSocket rooms
 *   4. detect hardware encoders              5. schedule log pruning    6. flush data on shutdown
 */
import { env } from './config.js';
import { sqlite } from './db/sqlite.js';
import { db, load, flush } from './db/store.js';
import { createApp } from './app.js';
import { attachParties } from './realtime/parties.js';
import { detectEncoders } from './lib/transcode.js';
import { pruneLogs } from './lib/activity.js';

load();
const app = createApp();
const server = app.listen(env.PORT, env.HOST, () => console.log(`Snugstream on http://${env.HOST}:${env.PORT}  ·  SQLite: ${sqlite.name}`));
attachParties(server);
detectEncoders(); // async; results shown in Admin → Transcoding

pruneLogs(db.cfg.logDays);
setInterval(() => pruneLogs(db.cfg.logDays), 24 * 3600e3);

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => { flush(); sqlite.close(); process.exit(0); });
}
