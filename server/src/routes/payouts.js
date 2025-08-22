
import { Router } from 'express';
import { z } from 'zod';
import db from '../db/index.js';
import { initPi } from '../pi/backend.js';

const r = Router();
const pi = initPi();

const CreateSchema = z.object({
  uid: z.string().min(1),
  amount: z.number().positive(),
  memo: z.string().min(1).max(120),
  metadata: z.record(z.any()).default({})
});

// 1) Create A2U payment (server -> user)
r.post('/create', async (req, res) => {
  try {
    const body = CreateSchema.parse(req.body);
    const { uid, amount, memo, metadata } = body;
    const payment = await pi.createPayment({ uid, amount, memo, metadata });
    db.prepare('INSERT INTO payouts_a2u (id, uid, amount, memo, status, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(payment.identifier, uid, amount, memo, 'created', new Date().toISOString());
    res.json({ ok: true, payment });
  } catch (err) {
    console.error(err);
    res.status(400).json({ ok: false, error: err.message });
  }
});

// 2) Submit to blockchain
r.post('/submit', async (req, res) => {
  try {
    const { paymentId } = req.body;
    if (!paymentId) throw new Error('paymentId required');
    const txid = await pi.submitPayment(paymentId);
    db.prepare('UPDATE payouts_a2u SET txid=?, status=? WHERE id=?')
      .run(txid, 'submitted', paymentId);
    res.json({ ok: true, txid });
  } catch (err) {
    console.error(err);
    res.status(400).json({ ok: false, error: err.message });
  }
});

// 3) Complete (verify) payment
r.post('/complete', async (req, res) => {
  try {
    const { paymentId, txid } = req.body;
    if (!paymentId || !txid) throw new Error('paymentId and txid required');
    const completed = await pi.completePayment(paymentId, txid);
    const status = completed && completed.status ? completed.status : 'unknown';
    db.prepare('UPDATE payouts_a2u SET status=? WHERE id=?')
      .run(status, paymentId);
    res.json({ ok: true, completed });
  } catch (err) {
    console.error(err);
    res.status(400).json({ ok: false, error: err.message });
  }
});

export default r;
