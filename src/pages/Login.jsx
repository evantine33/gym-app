import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Dumbbell, Eye, EyeOff, Loader2 } from 'lucide-react'

export default function Login() {
  const { login, authLoading, state } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/') // the route guard sends each role to its own home (or to gym setup)
    } catch (err) {
      setError(err.message || 'Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  // Demo quick login (only shown when Supabase is not configured)
  const quickLogin = async (role) => {
    setError('')
    setLoading(true)
    try {
      const user = state.users.find(u => u.role === role)
      if (user) {
        await login(user.email, user.password)
        navigate(role === 'coach' ? '/coach' : '/dashboard')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const isDemo = !import.meta.env.VITE_SUPABASE_URL

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center mb-4">
            <Dumbbell className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">Gymi</h1>
        </div>

        {/* Form */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Sign in</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Email</label>
              <input
                type="email"
                className="input"
                placeholder="you@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  className="input pr-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-red-400 text-sm bg-red-900/20 border border-red-800 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button type="submit" disabled={loading || authLoading} className="btn-primary w-full py-2.5 flex items-center justify-center gap-2">
              {(loading || authLoading) ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in…</> : 'Sign In'}
            </button>
          </form>

          <div className="flex items-center justify-between mt-4">
            <Link to="/forgot-password" className="text-sm text-gray-500 hover:text-gray-300">
              Forgot password?
            </Link>
            <p className="text-sm text-gray-500">
              New?{' '}
              <Link to="/register" className="text-orange-400 hover:text-orange-300 font-medium">
                Create account
              </Link>
            </p>
            <p className="text-xs text-gray-600">
              Gym owner? <Link to="/pricing" className="underline">See pricing</Link>
            </p>
          </div>
        </div>

        {/* Demo shortcuts — only shown in demo/dev mode */}
        {isDemo && (
          <div className="mt-4 card">
            <p className="text-xs text-gray-500 mb-3 font-medium uppercase tracking-wide">Demo quick login</p>
            <div className="flex gap-2">
              <button
                onClick={() => quickLogin('coach')}
                disabled={loading}
                className="flex-1 bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 text-orange-400 text-sm font-medium py-2 rounded-lg transition disabled:opacity-50"
              >
                Coach View
              </button>
              <button
                onClick={() => quickLogin('member')}
                disabled={loading}
                className="flex-1 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-400 text-sm font-medium py-2 rounded-lg transition disabled:opacity-50"
              >
                Member View
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
