import { useEffect, useState, useCallback } from 'react'
import { Navigate } from 'react-router-dom'
import { RefreshCw, Building2, Users, DollarSign, Activity, Save } from 'lucide-react'
import { rpcAdminOverview, rpcAdminSetBilling } from '../lib/supabase'

const money = cents => `$${((cents || 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
const ago = d => {
  if (!d) return 'never'
  const days = Math.floor((Date.now() - new Date(d).getTime()) / 86400000)
  return days <= 0 ? 'today' : days === 1 ? 'yesterday' : `${days}d ago`
}
const STATUS = {
  free: 'bg-gray-700 text-gray-300', trial: 'bg-blue-500/20 text-blue-300', active: 'bg-green-500/20 text-green-300',
  past_due: 'bg-red-500/20 text-red-300', canceled: 'bg-gray-800 text-gray-500',
}

function Stat({ icon: Icon, label, value, sub }) {
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 text-gray-400 text-xs mb-1"><Icon size={14} />{label}</div>
      <div className="text-2xl font-bold">{value}</div>
      {sub && <div className="text-xs text-gray-500 mt-0.5">{sub}</div>}
    </div>
  )
}

function GymRow({ g, onSaved }) {
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({ status: g.status, price: (g.monthly_price_cents / 100).toString(), plan: g.plan, notes: g.notes, trialEnds: g.trial_ends || '' })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const save = async () => {
    setBusy(true); setErr('')
    const { error } = await rpcAdminSetBilling({
      gymId: g.id, status: f.status, priceCents: Math.round((parseFloat(f.price) || 0) * 100),
      plan: f.plan, notes: f.notes, trialEnds: f.trialEnds || null,
    })
    setBusy(false)
    if (error) setErr(error.message); else { setOpen(false); onSaved() }
  }

  return (
    <div className="border-b border-gray-800 last:border-0">
      <button onClick={() => setOpen(o => !o)} className="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-gray-800/40">
        <div className="flex-1 min-w-0">
          <div className="font-semibold truncate">{g.name}</div>
          <div className="text-xs text-gray-500 truncate">{g.owner_name || 'Unknown owner'} · joined {ago(g.created_at)} · active {ago(g.last_activity)}</div>
        </div>
        <div className="text-right text-xs text-gray-400 hidden sm:block">
          <div>{g.members} members · {g.coaches} coaches</div>
          <div>{g.workouts_30d} workouts · {g.logs_30d} logs (30d)</div>
        </div>
        <div className="text-right w-24">
          <div className="font-semibold">{g.monthly_price_cents ? money(g.monthly_price_cents) + '/mo' : '—'}</div>
          <span className={`text-[10px] px-2 py-0.5 rounded-full ${STATUS[g.status]}`}>{g.status.replace('_', ' ')}</span>
        </div>
      </button>
      {open && (
        <div className="px-4 pb-4 grid grid-cols-2 gap-3 bg-gray-900/40">
          <label className="text-xs text-gray-400">Status
            <select className="input mt-1" value={f.status} onChange={e => setF({ ...f, status: e.target.value })}>
              {['free', 'trial', 'active', 'past_due', 'canceled'].map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
            </select>
          </label>
          <label className="text-xs text-gray-400">Monthly price ($)
            <input className="input mt-1" type="number" min="0" step="1" value={f.price} onChange={e => setF({ ...f, price: e.target.value })} />
          </label>
          <label className="text-xs text-gray-400">Plan name
            <input className="input mt-1" value={f.plan} onChange={e => setF({ ...f, plan: e.target.value })} placeholder="e.g. Standard" />
          </label>
          <label className="text-xs text-gray-400">Trial ends
            <input className="input mt-1" type="date" value={f.trialEnds} onChange={e => setF({ ...f, trialEnds: e.target.value })} />
          </label>
          <label className="text-xs text-gray-400 col-span-2">Notes
            <input className="input mt-1" value={f.notes} onChange={e => setF({ ...f, notes: e.target.value })} placeholder="Contact, deal terms…" />
          </label>
          {err && <p className="col-span-2 text-xs text-red-400">{err}</p>}
          <button onClick={save} disabled={busy} className="btn-primary col-span-2 py-2 text-sm font-semibold flex items-center justify-center gap-2">
            <Save size={14} />{busy ? 'Saving…' : 'Save billing'}
          </button>
        </div>
      )}
    </div>
  )
}

export default function Admin() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [denied, setDenied] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error } = await rpcAdminOverview()
    setLoading(false)
    if (error) {
      if (/Not authorized/i.test(error.message)) setDenied(true); else setError(error.message)
      return
    }
    setData(data)
  }, [])
  useEffect(() => { load() }, [load])

  if (denied) return <Navigate to="/" replace />
  if (!data) return <div className="p-8 text-gray-400">{error ? `Could not load: ${error}` : 'Loading…'}</div>

  const { totals: t, billing: b, gyms, weekly } = data
  const maxSignups = Math.max(1, ...weekly.map(w => Math.max(w.signups, w.gyms)))

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Owner Dashboard</h1>
          <p className="text-gray-400 text-sm">Every gym on Gymi. Only platform owners can see this.</p>
        </div>
        <button onClick={load} className="btn-secondary px-3 py-2 text-sm flex items-center gap-2">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat icon={DollarSign} label="Monthly revenue (MRR)" value={money(b.mrr_cents)} sub={`${money(b.mrr_cents * 12)} / year · ${b.paying} paying`} />
        <Stat icon={Building2} label="Gyms" value={t.gyms} sub={`+${t.gyms_30d} in 30 days`} />
        <Stat icon={Users} label="Members" value={t.members} sub={`${t.coaches} coaches · +${t.signups_30d} signups (30d)`} />
        <Stat icon={Activity} label="Active gyms (14d)" value={`${t.active_gyms_14d}/${t.gyms}`} sub="posted, logged, or chatted" />
      </div>

      {(b.trials > 0 || b.past_due > 0 || b.canceled > 0) && (
        <div className="card p-4 text-sm flex flex-wrap gap-x-6 gap-y-1 text-gray-300">
          <span>Trials: <b>{b.trials}</b> ({money(b.trial_cents)}/mo if they convert)</span>
          <span>Past due: <b>{b.past_due}</b> ({money(b.past_due_cents)}/mo at risk)</span>
          <span>Canceled: <b>{b.canceled}</b></span>
        </div>
      )}

      <div className="card p-4">
        <div className="text-sm font-semibold mb-3">Last 12 weeks <span className="text-gray-500 font-normal">— <span className="text-orange-400">■</span> new gyms, <span className="text-gray-400">■</span> signups</span></div>
        <div className="flex items-end gap-1.5 h-24">
          {weekly.map(w => (
            <div key={w.week} className="flex-1 flex flex-col justify-end gap-0.5 h-full" title={`Week of ${w.week}: ${w.gyms} gyms, ${w.signups} signups`}>
              <div className="bg-gray-500 rounded-sm" style={{ height: `${(w.signups / maxSignups) * 100}%`, minHeight: w.signups ? 2 : 0 }} />
              <div className="bg-orange-500 rounded-sm" style={{ height: `${(w.gyms / maxSignups) * 100}%`, minHeight: w.gyms ? 2 : 0 }} />
            </div>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-800 text-sm font-semibold">Gyms ({gyms.length}) <span className="text-gray-500 font-normal">— tap a gym to set what it pays</span></div>
        {gyms.length === 0 ? <p className="p-6 text-gray-500 text-sm">No gyms yet.</p>
          : gyms.map(g => <GymRow key={g.id + g.status + g.monthly_price_cents} g={g} onSaved={load} />)}
      </div>
      <p className="text-xs text-gray-600">Revenue is calculated from the billing you set per gym. Once Stripe is connected it can fill these in automatically.</p>
    </div>
  )
}
