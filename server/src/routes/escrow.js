
import { Router } from 'express';
import db from '../db/index.js';

const r = Router();

// Create escrow record (after a U2A payment succeeds)
r.post('/create', (req, res) => {
  const { escrowId, jobId, clientUid, freelancerUid, amount } = req.body;
  if (!escrowId || !jobId || !clientUid || !freelancerUid || !amount) {
    return res.status(400).json({ ok: false, error: 'Missing fields' });
  }
  db.prepare('INSERT INTO escrows (id, job_id, client_uid, freelancer_uid, amount, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(escrowId, jobId, clientUid, freelancerUid, amount, 'funded', new Date().toISOString());
  res.json({ ok: true });
});

// Release escrow (calls the payout flow via server-to-user steps)
r.post('/release', (req, res) => {
  const { escrowId } = req.body;
  if (!escrowId) return res.status(400).json({ ok: false, error: 'escrowId required' });
  const escrow = db.prepare('SELECT * FROM escrows WHERE id=?').get(escrowId);
  if (!escrow) return res.status(404).json({ ok: false, error: 'escrow not found' });
  if (escrow.status !== 'funded') return res.status(400).json({ ok: false, error: 'escrow not in funded state' });
  // Frontend should now: /payouts/create -> /payouts/submit -> /payouts/complete
  db.prepare('UPDATE escrows SET status=? WHERE id=?').run('releasing', escrowId);
  res.json({ ok: true, next: ['/api/payouts/create', '/api/payouts/submit', '/api/payouts/complete'], meta: { uid: escrow.freelancer_uid, amount: escrow.amount } });
});

export default r;
