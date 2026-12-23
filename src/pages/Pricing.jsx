import { Link } from 'react-router-dom'
import { Check, Dumbbell } from 'lucide-react'
import { PLANS, TRIAL_DAYS } from '../lib/plans'
import { SUPPORT_EMAIL } from '../lib/business'

export default function Pricing() {
  return (
    <div className="min-h-screen bg-black text-gray-200 px-4 py-10">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-2 text-white font-black text-xl"><Dumbbell className="text-orange-500" />Gymi</div>
          <Link to="/login" className="text-sm text-orange-400">Sign in</Link>
        </div>

        <div className="text-center mb-10">
          <h1 className="text-4xl font-black text-white mb-3">Simple pricing for your gym</h1>
          <p className="text-gray-400 max-w-xl mx-auto">Program workouts for your whole gym or for individual members, track results, and keep your community in one app. {TRIAL_DAYS}-day free trial, cancel anytime.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLANS.map(p => (
            <div key={p.id} className={`rounded-2xl p-5 flex flex-col border ${p.popular ? 'border-orange-500 bg-gray-900' : 'border-gray-800 bg-gray-900/60'}`}>
              {p.popular && <span className="self-start text-[10px] font-bold uppercase tracking-wide bg-orange-500 text-white px-2 py-0.5 rounded-full mb-2">Most popular</span>}
              <h2 className="text-lg font-bold text-white">{p.name}</h2>
              <div className="mt-2 mb-1"><span className="text-4xl font-black text-white">${p.price}</span><span className="text-gray-500 text-sm"> /month</span></div>
              <p className="text-sm text-gray-400 mb-4">{p.members}</p>
              <ul className="space-y-2 text-sm mb-6 flex-1">
                {p.features.map(f => <li key={f} className="flex gap-2"><Check size={16} className="text-orange-400 shrink-0 mt-0.5" />{f}</li>)}
              </ul>
              <Link to="/register" className="btn-primary text-center py-2.5 text-sm font-semibold">Start {TRIAL_DAYS}-day free trial</Link>
            </div>
          ))}
        </div>

        <div className="text-center text-sm text-gray-500 mt-10 space-y-1">
          <p>Members join free through your gym's invite link. You only pay for the gym.</p>
          {SUPPORT_EMAIL && <p>Questions? <a className="text-orange-400 underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>}
          <p><Link to="/gym-terms" className="underline">Terms</Link> · <Link to="/gym-privacy" className="underline">Privacy</Link></p>
        </div>
      </div>
    </div>
  )
}
