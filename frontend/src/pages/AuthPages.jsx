import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ArrowRight, Building2 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { errorMessage } from '../services/api'

export function LoginPage() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user) return
    const home = user.role === 'admin' ? '/admin' : user.role === 'store_owner' ? '/owner' : '/discover'
    navigate(home, { replace: true })
  }, [user, navigate])

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!form.email || !form.password) return setError('Enter your email and password.')
    setLoading(true)
    try {
      const current = await login(form)
      const home = current.role === 'admin' ? '/admin' : current.role === 'store_owner' ? '/owner' : '/discover'
      navigate(location.state?.from?.pathname || home, { replace: true })
    } catch (err) {
      setError(errorMessage(err, 'Login failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-shell">
      <aside className="auth-story">
        <div className="auth-brand"><span><Building2 size={20} /></span><b>STOREHUB</b></div>
        <div className="story-copy"><p className="eyebrow">Discover with confidence</p><h1>Trusted places.<br />Real opinions.</h1><p>Find well-rated stores and help the community make better choices.</p></div>
        <div className="story-footer"><span>Enterprise store network</span><span>Secure sign in</span></div>
      </aside>
      <main className="auth-main">
        <div className="auth-card">
          <p className="eyebrow">Welcome back</p>
          <h2>Sign in to StoreHub</h2>
          <p className="auth-intro">Use your account credentials to continue.</p>
          {error && <div className="form-error">{error}</div>}
          <form onSubmit={submit}>
            <label>Email address<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" required /></label>
            <label>Password<div className="password-input"><input type={show ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Enter your password" required /><button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
            <button className="primary-button auth-submit" type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}{!loading && <ArrowRight size={17} />}</button>
          </form>
          <p className="auth-switch">New to StoreHub? <Link to="/register">Create an account</Link></p>
        </div>
      </main>
    </div>
  )
}

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' })
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (form.name.trim().length < 20 || form.name.trim().length > 60) return setError('Name must contain 20-60 characters.')
    if (form.address.length > 400) return setError('Address cannot exceed 400 characters.')
    if (!/^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/.test(form.password)) return setError('Password must be 8-16 characters with one uppercase letter and one special character.')
    setLoading(true)
    try {
      await register(form)
      navigate('/login', { replace: true })
    } catch (err) {
      setError(errorMessage(err, 'Registration failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-shell register-shell">
      <aside className="auth-story"><div className="auth-brand"><span><Building2 size={20} /></span><b>STOREHUB</b></div><div className="story-copy"><p className="eyebrow">Join the community</p><h1>Share honest.<br />Choose wisely.</h1><p>Rate the stores you visit and discover places recommended by real customers.</p></div></aside>
      <main className="auth-main"><div className="auth-card register-card"><p className="eyebrow">Create account</p><h2>Join StoreHub</h2><p className="auth-intro">Create your normal customer account.</p>{error && <div className="form-error">{error}</div>}<form onSubmit={submit}>
        <label>Full name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="At least 20 characters" required minLength={20} maxLength={60} /></label>
        <label>Email address<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" required /></label>
        <label>Address<textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Your address" required maxLength={400} /></label>
        <label>Password<div className="password-input"><input type={show ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="8-16 characters" required /><button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
        <button className="primary-button auth-submit" type="submit" disabled={loading}>{loading ? 'Creating account...' : 'Create account'}{!loading && <ArrowRight size={17} />}</button>
      </form><p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p></div></main>
    </div>
  )
}
