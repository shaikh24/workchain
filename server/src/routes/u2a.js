
import { Router } from 'express';
import axios from 'axios';
import { z } from 'zod';
import db from '../db/index.js';

const r = Router();

const ApproveSchema = z.object({
  paymentId: z.string().min(1)
});

const CompleteSchema = z.object({
  paymentId: z.string().min(1),
  txid: z.string().min(1)
});

function piHeaders() {
  return { Authorization: `Key ${process.env.PI_API_KEY}` };
}

// Approve payment
r.post('/approve', async (req, res) => {
  try {
    const { paymentId } = ApproveSchema.parse(req.body);
    const url = `https://api.minepi.com/v2/payments/${paymentId}/approve`;
    const { data } = await axios.post(url, {}, { headers: piHeaders() });
    db.prepare('INSERT OR REPLACE INTO payments_u2a (id, status, created_at) VALUES (?, ?, ?)')
      .run(paymentId, 'approved', new Date().toISOString());
    res.json({ ok: true, data });
  } catch (err) {
    console.error(err);
    res.status(400).json({ ok: false, error: err.message });
  }
});

// Complete payment
r.post('/complete', async (req, res) => {
  try {
    const { paymentId, txid } = CompleteSchema.parse(req.body);
    const url = `https://api.minepi.com/v2/payments/${paymentId}/complete`;
    const { data } = await axios.post(url, { txid }, { headers: piHeaders() });
    db.prepare('UPDATE payments_u2a SET txid=?, status=? WHERE id=?')
      .run(txid, 'completed', paymentId);
    res.json({ ok: true, data });
  } catch (err) {
    console.error(err);
    res.status(400).json({ ok: false, error: err.message });
  }
});

export default r;
