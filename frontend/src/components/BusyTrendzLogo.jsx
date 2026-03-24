import React from 'react'

export default function BusyTrendzLogo({ compact = false }) {
  if (compact) {
    return (
      <div className="busy-logo busy-logo-compact">
        <svg className="busy-logo-icon" viewBox="0 0 100 100" aria-hidden="true">
          <rect x="18" y="18" width="64" height="64" rx="10" ry="10" transform="rotate(45 50 50)" fill="none" stroke="currentColor" strokeWidth="7" />
          <line x1="18" y1="50" x2="82" y2="50" stroke="currentColor" strokeWidth="6" />
          <line x1="50" y1="18" x2="50" y2="82" stroke="currentColor" strokeWidth="6" />
          <line x1="28" y1="28" x2="72" y2="72" stroke="currentColor" strokeWidth="5" />
          <line x1="72" y1="28" x2="28" y2="72" stroke="currentColor" strokeWidth="5" />
        </svg>
        <div className="busy-logo-text-stack">
          <span>BUSY</span>
          <span>TRENDZ</span>
        </div>
      </div>
    )
  }

  return (
    <div className="busy-logo busy-logo-full">
      <svg className="busy-logo-icon" viewBox="0 0 100 100" aria-hidden="true">
        <rect x="18" y="18" width="64" height="64" rx="10" ry="10" transform="rotate(45 50 50)" fill="none" stroke="currentColor" strokeWidth="7" />
        <line x1="18" y1="50" x2="82" y2="50" stroke="currentColor" strokeWidth="6" />
        <line x1="50" y1="18" x2="50" y2="82" stroke="currentColor" strokeWidth="6" />
        <line x1="28" y1="28" x2="72" y2="72" stroke="currentColor" strokeWidth="5" />
        <line x1="72" y1="28" x2="28" y2="72" stroke="currentColor" strokeWidth="5" />
      </svg>
      <div className="busy-logo-text-block">
        <div className="busy-logo-name">
          <span>BUSY</span>
          <span>TRENDZ</span>
        </div>
        <div className="busy-logo-tagline">CLOTHES THAT GET YOU NOTICED</div>
      </div>
    </div>
  )
}

