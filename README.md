
# WorkChain — Pi-powered Freelance Marketplace (with A2U payouts)

This is a full-stack Node.js app designed for the Pi Network Hackathon. It includes:

- **U2A (User-to-App) payments** via Pi App Platform callbacks.
- **A2U (App-to-User) payouts** to pay freelancers, rewards, or refunds.
- Minimal React client to demo auth, create U2A test payment, and trigger A2U payout.
- Ready for deployment on **Render** and local dev via `npm run dev`.

> NOTE: Use **Pi Testnet** for development. Replace env values with your **Pi Developer Portal** credentials.

---

## Quick Start (Local)

### 1) Prereqs
- Node 18+ and npm
- A Pi Developer account + an App (get your **API Key**, **App ID**, **App Wallet Private Seed**).

### 2) Setup
```bash
cd server
cp .env.example .env
# edit .env with your keys
npm install
npm run dev
```

### 3) Frontend
```bash
cd ../client
npm install
npm start
```

The server runs on http://localhost:4000 and client on http://localhost:5173

---

## A2U Payout Flow (Server)

1. `POST /api/payouts/create` — creates an A2U payment for a given `uid`, `amount`, `memo`, `metadata`.
2. `POST /api/payouts/submit` — submits the created payment to the Pi blockchain, returns `txid`.
3. `POST /api/payouts/complete` — completes the payment with `paymentId` and `txid` and verifies status.
4. Optional: use `POST /api/escrow/release` to orchestrate an end-to-end payout once a milestone is approved.

See `server/src/payouts.js` for the reference implementation.

---

## U2A Flow (Client → Server)

- Client uses `window.Pi.createPayment(...)` (in Pi Browser) with callbacks:
  - `onReadyForServerApproval` → `POST /api/u2a/approve` (server calls `/payments/{id}/approve`)
  - `onReadyForServerCompletion` → `POST /api/u2a/complete` (server calls `/payments/{id}/complete`)

A minimal demo is included in `client/src/App.jsx`. Use Pi Browser to test real U2A.

---

## Environment (.env in /server)

```
PORT=4000
NODE_ENV=development
# Pi App Platform
PI_API_KEY=your_server_api_key_from_developer_portal
PI_APP_ID=your_app_id_from_developer_portal
PI_PRIVATE_SEED=your_app_wallet_private_seed
# Set to 'true' to use Testnet
PI_USE_SANDBOX=true
# CORS
CORS_ORIGIN=*
```

---

## Deploy to Render

1. Push this repo to GitHub.
2. Create a **Web Service** on Render for `/server` (Node).
3. Add the environment variables above in Render's dashboard.
4. (Optional) Create a **Static Site** for `/client` and set `VITE_SERVER_URL` env to your server URL.

---

## Security Notes

- Always verify the payment via the server **/complete** step before delivering value.
- Store `paymentId` and `txid` to avoid duplicate payouts (simple SQLite used here).
- Never expose `PI_API_KEY` or `PI_PRIVATE_SEED` to the client.

---

## License

MIT
