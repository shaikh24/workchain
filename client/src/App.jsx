
import React, { useState } from 'react'

const SERVER = import.meta.env.VITE_SERVER_URL || 'http://localhost:4000'

export default function App(){
  const [uid, setUid] = useState('test-user-1')
  const [amount, setAmount] = useState(0.01)
  const [memo, setMemo] = useState('Milestone payment')
  const [paymentId, setPaymentId] = useState('')
  const [txid, setTxid] = useState('')
  const [log, setLog] = useState([])

  const push = (m)=> setLog(l=>[...l, m])

  async function a2uCreate(){
    const res = await fetch(`${SERVER}/api/payouts/create`,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ uid, amount: Number(amount), memo, metadata:{ reason:'payout-demo' } })
    }).then(r=>r.json())
    push(res)
    if(res.ok) setPaymentId(res.payment.identifier)
  }

  async function a2uSubmit(){
    const res = await fetch(`${SERVER}/api/payouts/submit`,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ paymentId })
    }).then(r=>r.json())
    push(res)
    if(res.ok) setTxid(res.txid)
  }

  async function a2uComplete(){
    const res = await fetch(`${SERVER}/api/payouts/complete`,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ paymentId, txid })
    }).then(r=>r.json())
    push(res)
  }

  return (
    <div style={{fontFamily:'Inter, system-ui', maxWidth: 720, margin:'2rem auto'}}>
      <h1>WorkChain — Payout Demo</h1>
      <p>Use this page in Pi Browser for U2A testing. A2U can be tested anywhere.</p>

      <div style={{display:'grid', gap:'8px'}}>
        <label>UID <input value={uid} onChange={e=>setUid(e.target.value)} /></label>
        <label>Amount (Pi) <input type="number" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} /></label>
        <label>Memo <input value={memo} onChange={e=>setMemo(e.target.value)} /></label>
      </div>

      <div style={{display:'flex', gap:'8px', marginTop: 12}}>
        <button onClick={a2uCreate}>1) Create</button>
        <button onClick={a2uSubmit} disabled={!paymentId}>2) Submit</button>
        <button onClick={a2uComplete} disabled={!paymentId || !txid}>3) Complete</button>
      </div>

      <pre style={{background:'#111', color:'#eee', padding:12, borderRadius:8, marginTop:16, whiteSpace:'pre-wrap'}}>
        {JSON.stringify(log, null, 2)}
      </pre>
    </div>
  )
}
