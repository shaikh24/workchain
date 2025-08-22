
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import db from './db/index.js';
import payouts from './routes/payouts.js';
import u2a from './routes/u2a.js';
import escrow from './routes/escrow.js';

const app = express();
app.use(express.json());
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || '*' }));
app.use(helmet());
app.use(morgan('dev'));

app.get('/', (req, res) => {
  res.json({ name: 'WorkChain Server', status: 'ok', time: new Date().toISOString() });
});

app.use('/api/payouts', payouts);
app.use('/api/u2a', u2a);
app.use('/api/escrow', escrow);

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`WorkChain server listening on :${port}`);
});
