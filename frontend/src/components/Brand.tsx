import { Link } from 'react-router-dom'

export function BasketballMark({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="17" fill="currentColor" />
      <path
        d="M3 20h34M20 3v34M8 8c16 5 19 11 24 24M32 8C16 13 13 19 8 32"
        stroke="#171714"
        strokeWidth="1.8"
      />
    </svg>
  )
}

export default function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Who Got Next home">
      <BasketballMark className="brand-mark" />
      <span>
        WHO GOT <span className="brand-accent">NEXT</span>
        <span className="brand-period">.</span>
      </span>
    </Link>
  )
}

export function AppFooter() {
  return (
    <footer className="app-footer">
      <span>For the love of the game.</span>
      <span>SDSU · Aztec Recreation Center</span>
    </footer>
  )
}
