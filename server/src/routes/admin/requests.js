/** routes/admin/requests.js: admin view of requests (paginated) + status changes (approve / decline / done). */
import { Router } from 'express';
import { db, save } from '../../db/store.js';
import { paged } from '../../lib/util.js';
import { byVotes, requestView } from '../requests.js';

const r = Router();

r.get('/requests', (req, res) => {
  const status = String(req.query.status || '');
  const list = db.reqs.filter((x) => !status || x.status === status).sort(byVotes);
  res.json(paged(req, list, (x) => requestView(x, '')));
});

r.patch('/requests/:id', (req, res) => {
  const item = db.reqs.find((x) => x.id === req.params.id);
  if (item && ['pending', 'approved', 'declined', 'done'].includes(req.body.status)) {
    item.status = req.body.status;
    if (item.status === 'done') item.doneAt = Date.now(); else delete item.doneAt;
  }
  save();
  res.json(item && requestView(item, ''));
});

export default r;
