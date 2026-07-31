import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Dumbbell, Loader2, ArrowLeft } from 'lucide-react'
import { sbResetPasswordEmail } from '../lib/supabase'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { error: err } = await sbResetPasswordEmail(email)
      if (err) throw err
      setSent(true)
    } catch (err) {
      setError(err.message || 'Something went wrong. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center mb-4">
            <Dumbbell className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">Gymi</h1>
        </div>

        <div className="card">
          {sent ? (
            <div className="text-center">
              <p className="text-white font-semibold mb-2">Check your email</p>
              <p className="text-gray-400 text-sm mb-5">
                We sent a password reset link to <span className="text-white">{email}</span>. Check your inbox and spam folder.
              </p>
              <Link to="/login" className="text-orange-400 hover:text-orange-300 text-sm font-medium">
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              <h2 className="text-lg font-semibold mb-1">Forgot password?</h2>
              <p className="text-gray-400 text-sm mb-4">Enter your email and we'll send you a reset link.</p>
              <form onSubmit={handleSubmit} className="space-y-4">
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

                {error && (
                  <p className="text-red-400 text-sm bg-red-900/20 border border-red-800 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 flex items-center justify-center gap-2">
                  {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</> : 'Send reset link'}
                </button>
              </form>

              <Link to="/login" className="flex items-center gap-1 justify-center text-sm text-gray-500 hover:text-gray-300 mt-4">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to sign in
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
