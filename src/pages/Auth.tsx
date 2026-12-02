import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { LuLock, LuMail, LuStore } from 'react-icons/lu'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { supabase } from '@/lib/supabase'

type AuthMode = 'signin' | 'signup'

export function Auth({ initialMode = 'signin' }: { initialMode?: AuthMode }) {
  const navigate = useNavigate()
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  function switchMode(next: AuthMode) {
    setMode(next)
    setError('')
    setMessage('')
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!supabase) {
      setError('Supabase is not configured. Check your environment variables.')
      return
    }

    const trimmedEmail = email.trim()
    if (!trimmedEmail || password.length < 6) {
      setError('Enter a valid email and a password of at least 6 characters.')
      return
    }

    setLoading(true)
    try {
      if (mode === 'signin') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        })
        if (signInError) {
          setError(signInError.message)
          return
        }
        navigate('/restaurant', { replace: true })
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: {
              full_name: name.trim() || 'Restaurant Partner',
              role: 'restaurant',
            },
          },
        })
        if (signUpError) {
          setError(signUpError.message)
          return
        }
        if (data.session) {
          navigate('/restaurant', { replace: true })
        } else {
          setMessage('Account created! Please check your email to confirm, then sign in.')
          setMode('signin')
        }
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="detail auth-screen">
      <div className="auth-head">
        <img className="auth-logo" src="/media/ghost-couriers-logo.png" alt="Ghost Couriers" />
        <p className="eyebrow">RESTAURANT PARTNER</p>
        <h1>{mode === 'signin' ? 'Sign in to your kitchen' : 'Create partner account'}</h1>
        <p>
          {mode === 'signin'
            ? 'Manage live orders, menu items, and payouts.'
            : 'Register to manage your restaurant menu and orders.'}
        </p>
      </div>

      <div className="auth-card">
        <div className="role-seg auth-tabs">
          <button
            type="button"
            className={mode === 'signin' ? 'active' : ''}
            onClick={() => switchMode('signin')}
          >
            Sign in
          </button>
          <button
            type="button"
            className={mode === 'signup' ? 'active' : ''}
            onClick={() => switchMode('signup')}
          >
            Sign up
          </button>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <label>
              <span className="auth-label-head">
                <LuStore size={14} /> Restaurant / Owner name
              </span>
              <Input
                required
                placeholder="e.g. Watercourse Foods"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </label>
          )}

          <label>
            <span className="auth-label-head">
              <LuMail size={14} /> Email
            </span>
            <Input
              required
              type="email"
              autoComplete="email"
              placeholder="partner@restaurant.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </label>

          <label>
            <span className="auth-label-head">
              <LuLock size={14} /> Password
            </span>
            <Input
              required
              type="password"
              minLength={6}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              placeholder="At least 6 characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </label>

          {error && <p role="alert" className="auth-error">{error}</p>}
          {message && <p role="status" className="auth-success">{message}</p>}

          <Button type="submit" className="wide" disabled={loading}>
            {loading
              ? (mode === 'signin' ? 'Signing in...' : 'Creating account...')
              : (mode === 'signin' ? 'Sign in' : 'Create account')}
          </Button>
        </form>
      </div>
    </div>
  )
}
