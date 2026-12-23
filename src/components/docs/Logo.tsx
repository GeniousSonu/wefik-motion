/** Three diamonds stacked forward: each one is lower, stronger and closer than the one behind. */
export function Logo({ className = 'size-7' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className={`logo shrink-0 ${className}`}>
      <defs>
        <linearGradient id="wefik-logo-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#65a30d" />
          <stop offset="1" stopColor="#0891b2" />
        </linearGradient>
      </defs>
      <path d="M24 6L42 14 24 22 6 14z" fill="url(#wefik-logo-gradient)" opacity="0.3" className="logo-layer" style={{ animationDelay: '160ms' }} />
      <path d="M24 14L42 22 24 30 6 22z" fill="url(#wefik-logo-gradient)" opacity="0.6" className="logo-layer" style={{ animationDelay: '80ms' }} />
      <path d="M24 22L42 30 24 38 6 30z" fill="url(#wefik-logo-gradient)" className="logo-layer" />
    </svg>
  )
}
