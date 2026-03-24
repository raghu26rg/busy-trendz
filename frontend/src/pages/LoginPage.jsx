import React, { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { login } from '../api/authApi'
import { clearToken, isAuthenticated } from '../utils/auth'
import BusyTrendzLogo from '../components/BusyTrendzLogo'

const BACKEND_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

export default function LoginPage() {
  const nav = useNavigate()
  const [searchParams] = useSearchParams()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  // If already logged in, don't keep user on login page.
  React.useEffect(() => {
    if (isAuthenticated()) {
      nav('/dashboard', { replace: true })
    }
  }, [nav])

  React.useEffect(() => {
    const err = searchParams.get('error')
    if (err) {
      setError('Authentication failed. Please try again.')
    }
  }, [searchParams])

  async function onSubmit(e) {
    e.preventDefault()
    setError('')

    try {
      const res = await login({ username, password })
      clearToken()
      localStorage.setItem('token', res.data.token)
      nav('/dashboard', { replace: true })
    } catch (err) {
      setError(err?.response?.data?.message || 'Invalid username or password')
    }
  }

  function onGoogleLogin() {
    // Full-page redirect to backend OAuth2 endpoint.
    window.location.href = `${BACKEND_BASE_URL}/oauth2/authorization/google`
  }

  return (
    <div className="login-page">
      <div className="login-hero">
        <img
          src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-login-img.png"
          alt="website login"
          className="login-hero-image"
        />
      </div>

      <div className="auth-card login-card">
        <BusyTrendzLogo />

        {error ? <div className="error">{error}</div> : null}

        <form className="form" onSubmit={onSubmit}>
          <label className="login-label">USERNAME</label>
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="admin" />

          <label className="login-label">PASSWORD</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="password"
          />

          <button className="btn btn-primary login-btn" type="submit">
            Login
          </button>
        </form>

        <div className="row" style={{ marginTop: 12 }}>
          <a className="link" href="/register">
            Create account
          </a>
          <button className="btn btn-secondary" onClick={onGoogleLogin} type="button">
            Continue with Google
          </button>
        </div>
      </div>
    </div>
  )
}

