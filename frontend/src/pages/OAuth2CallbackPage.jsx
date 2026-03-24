import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { clearToken } from '../utils/auth'

export default function OAuth2CallbackPage() {
  const [searchParams] = useSearchParams()
  const nav = useNavigate()
  const [error, setError] = useState('')

  useEffect(() => {
    const token = searchParams.get('token')
    clearToken()

    if (!token) {
      setError('Missing token in OAuth callback.')
      return
    }

    localStorage.setItem('token', token)
    nav('/dashboard', { replace: true })
  }, [searchParams, nav])

  return (
    <div className="container">
      <h2>Signing you in...</h2>
      {error ? <div className="error">{error}</div> : null}
    </div>
  )
}

