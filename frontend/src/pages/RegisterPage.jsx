import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { register } from '../api/authApi'

export default function RegisterPage() {
  const nav = useNavigate()

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    setError('')

    try {
      await register({ username, email, password })
      nav('/login', { replace: true })
    } catch (err) {
      setError(err?.response?.data?.message || 'Registration failed')
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h2 className="auth-title">Create your shopping account</h2>
        {error ? <div className="error">{error}</div> : null}

        <form className="form" onSubmit={onSubmit}>
          <label>Username</label>
          <input value={username} onChange={(e) => setUsername(e.target.value)} />

          <label>Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="row">
            <button className="btn btn-primary" type="submit">
              Create account
            </button>
            <a className="link" href="/login">
              Back to login
            </a>
          </div>
        </form>
      </div>
    </div>
  )
}

