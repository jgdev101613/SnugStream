/**
 * app.js: builds the Express app: security headers → network guard → API routers → built client (SPA).
 * Routers are grouped by feature in ./routes. Add a new router to the `api` list below.
 */
import express from 'express';
import compression from 'compression';
import fs from 'fs';
import path from 'path';
import { CLIENT_DIST } from './config.js';
import { security } from './middleware/security.js';
import { networkGuard } from './middleware/network.js';
import authRoutes from './routes/auth.js';
import mediaRoutes from './routes/media.js';
import profileRoutes from './routes/profiles.js';
import requestRoutes from './routes/requests.js';
import partyRoutes from './routes/parties.js';
import adminRoutes from './routes/admin/index.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(security);
  app.use(compression({ filter: (req, res) => (req.path.startsWith('/api/stream') ? false : compression.filter(req, res)) })); // never gzip video
  app.use(express.json({ limit: '20kb' }));
  app.use(networkGuard); // honours Admin → "Allow access outside the local network"

  const api = express.Router();
  api.use(authRoutes);
  api.use(mediaRoutes);
  api.use(profileRoutes);
  api.use(requestRoutes);
  api.use(partyRoutes);
  api.use('/admin', adminRoutes);
  app.use('/api', api);

  // The built React app (client/dist). Any other path returns index.html so client routes work.
  app.use(express.static(CLIENT_DIST, { maxAge: '1h' }));
  app.use((req, res) => {
    const index = path.join(CLIENT_DIST, 'index.html');
    fs.existsSync(index) ? res.sendFile(index) : res.status(404).send('Client not built. Run: npm start');
  });
  return app;
}
