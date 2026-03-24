import React from 'react'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="container">
      <h2>Page not found</h2>
      <Link className="link" to="/dashboard">
        Go to dashboard
      </Link>
    </div>
  )
}

