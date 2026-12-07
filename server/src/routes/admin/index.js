/**
 * routes/admin/index.js: everything under /api/admin. ONE place enforces "admin only" for all sub-routers.
 * To add an admin feature: create routes/admin/<name>.js and mount it below.
 */
import { Router } from 'express';
import { auth, admin } from '../../middleware/auth.js';
import users from './users.js';
import config from './config.js';
import library from './library.js';
import requests from './requests.js';
import logs from './logs.js';
import database from './database.js';

const r = Router();
r.use(auth, admin); // every /api/admin/* route requires an authenticated admin
r.use(users);
r.use(config);
r.use(library);
r.use(requests);
r.use(logs);
r.use(database);
export default r;
