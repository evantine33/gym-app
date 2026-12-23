import { useState } from 'react'
import { Copy, Check, Share2, Link2 } from 'lucide-react'

export default function InviteCard({ gym }) {
  const [copied, setCopied] = useState('')
  if (!gym?.joinCode) return null

  const link = `${window.location.origin}/register?code=${gym.joinCode}`

  const copy = async (key, text) => {
    try { await navigator.clipboard.writeText(text) } catch {}
    setCopied(key)
    setTimeout(() => setCopied(''), 1800)
  }
  const share = () => {
    if (navigator.share) {
      navigator.share({ title: `Join ${gym.name}`, text: `Join ${gym.name} on Gymi. Create your login here:`, url: link }).catch(() => {})
    } else {
      copy('link', link)
    }
  }

  return (
    <div className="card space-y-3">
      <div>
        <p className="text-sm font-bold text-white">Invite your members</p>
        <p className="text-xs text-gray-500 mt-0.5">
          Send this link. They create a username and password and land straight in your gym.
        </p>
      </div>

      <div className="flex items-center gap-2 bg-gray-800 border border-gray-700 rounded-xl px-3 py-2">
        <Link2 className="w-4 h-4 text-gray-500 flex-shrink-0" />
        <span className="text-xs text-gray-300 truncate flex-1">{link}</span>
        <button onClick={() => copy('link', link)} className="text-orange-400 hover:text-orange-300 text-xs font-semibold flex items-center gap-1">
          {copied === 'link' ? <><Check className="w-3.5 h-3.5" /> Copied</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
        </button>
      </div>

      <button onClick={share} className="btn-primary w-full py-2 flex items-center justify-center gap-2 text-sm">
        <Share2 className="w-4 h-4" /> Share invite
      </button>

      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => copy('code', gym.joinCode)} className="text-left bg-gray-800 border border-gray-700 rounded-xl px-3 py-2">
          <p className="text-[10px] text-gray-500 uppercase tracking-wide">Member code</p>
          <p className="font-mono font-bold text-orange-400 tracking-widest">{copied === 'code' ? 'Copied' : gym.joinCode}</p>
        </button>
        {gym.staffCode && (
          <button onClick={() => copy('staff', gym.staffCode)} className="text-left bg-gray-800 border border-gray-700 rounded-xl px-3 py-2">
            <p className="text-[10px] text-gray-500 uppercase tracking-wide">Staff coach code</p>
            <p className="font-mono font-bold text-blue-400 tracking-widest">{copied === 'staff' ? 'Copied' : gym.staffCode}</p>
          </button>
        )}
      </div>
      <p className="text-[11px] text-gray-600">Only give the staff code to coaches who should be able to edit workouts and programs.</p>
    </div>
  )
}
