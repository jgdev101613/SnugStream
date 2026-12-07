/** routes/parties.js: REST list of open Watch Together rooms visible to the user. (WebSocket logic: realtime/parties.js) */
import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { listParties } from '../realtime/parties.js';

const r = Router();
r.get('/parties', auth, (req, res) => res.json(listParties(req.user)));
export default r;
