'use client'

import { useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const css = `
.wefik-ticket { display: flex; border-radius: 16px; overflow: hidden; position: relative;
  container-type: inline-size;
  box-shadow: 0 4px 24px -4px rgb(0 0 0/.18); max-width: 480px; width: 100%; margin: 0 auto; }
@container (max-width: 300px) {
  .wefik-ticket-event { font-size: 1.1rem; }
  .wefik-ticket-main { padding: 16px; }
}
.wefik-ticket-main { flex: 1; background: var(--tbg, #171717); color: var(--tink, #f0f0f0); padding: 24px; min-width: 0; }
.dark .wefik-ticket { --tbg: #101010; }
.wefik-ticket-stub { width: 96px; flex: none; background: var(--stubg, #1f1f23); color: var(--stubink, #d4d4d8);
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
  position: relative; padding: 16px 8px; cursor: pointer; }
.dark .wefik-ticket-stub { --stubg: #18181b; }
.wefik-ticket-stub:focus-visible { outline: 2px solid #60a5fa; outline-offset: -2px; }
.wefik-ticket-stub:hover { --stubg: #2a2a30; }
/* Perforation: a row of dashes on each side of the border */
.wefik-ticket::before {
  content: ''; position: absolute; left: calc(100% - 96px - 1px); top: 0; bottom: 0; width: 2px;
  background: repeating-linear-gradient(to bottom, transparent 0, transparent 8px, var(--tbg, #171717) 8px, var(--tbg, #171717) 14px);
  z-index: 2;
}
.wefik-ticket-perf { position: absolute; left: calc(100% - 96px - 7px); top: 0; bottom: 0; width: 14px; z-index: 1;
  display: flex; flex-direction: column; justify-content: space-around; pointer-events: none; }
.wefik-ticket-hole { width: 14px; height: 14px; border-radius: 50%; background: var(--hole, #0a0a0a); }
.dark .wefik-ticket-hole { --hole: #000; }
.wefik-ticket-event { font-size: 1.5rem; font-weight: 800; letter-spacing: -0.04em; line-height: 1.1; margin-bottom: 6px; }
.wefik-ticket-venue { font-size: 0.8125rem; opacity: 0.6; margin-bottom: 20px; }
.wefik-ticket-row { display: flex; gap: 24px; flex-wrap: wrap; }
.wefik-ticket-field { }
.wefik-ticket-field-label { font-size: 0.6875rem; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0.85; }
.wefik-ticket-field-value { font-size: 0.9375rem; font-weight: 600; margin-top: 2px; }
.wefik-ticket-code { font-family: ui-monospace, monospace; font-size: 1.5rem; font-weight: 700; letter-spacing: 0.08em; writing-mode: vertical-rl; text-orientation: mixed; opacity: 0.8; }
.wefik-ticket-tear { font-size: 0.6875rem; letter-spacing: 0.06em; text-transform: uppercase; opacity: 0.9; text-align: center; }
.wefik-ticket-torn { animation: wefik-ticket-shake 0.4s ease-out; }
.wefik-ticket-stub[data-torn="true"] { opacity: 0.35; pointer-events: none; }
@keyframes wefik-ticket-shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px) rotate(-2deg); }
  75% { transform: translateX(4px) rotate(2deg); }
}
@media (prefers-reduced-motion: reduce) { .wefik-ticket-torn { animation: none; } }
`

export type TicketCardProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  eventName: string
  venue: string
  date: string
  time: string
  seat: string
  gate: string
  /** Short code shown on the stub. */
  code?: string
  /** Accent colour for the ticket background. */
  accentColor?: string
}

/** A perforated event ticket with a stub that tears off on click. */
export function TicketCard({
  eventName,
  venue,
  date,
  time,
  seat,
  gate,
  code = 'A1',
  accentColor,
  className,
  style,
  ...props
}: TicketCardProps) {
  const motionSafe = useMotionSafe()
  const [torn, setTorn] = useState(false)
  const [tearing, setTearing] = useState(false)

  const tear = () => {
    if (torn) return
    if (motionSafe) {
      setTearing(true)
      setTimeout(() => { setTearing(false); setTorn(true) }, 420)
    } else {
      setTorn(true)
    }
  }

  return (
    <>
      <style href="wefik-ticket-card" precedence="default">{css}</style>
      <div
        {...props}
        data-slot="ticket-card"
        className={cn('wefik-ticket', className)}
        style={{ ...style, ...(accentColor ? { '--tbg': accentColor } as React.CSSProperties : {}) }}
      >
        <div className="wefik-ticket-main">
          <div className="wefik-ticket-event">{eventName}</div>
          <div className="wefik-ticket-venue">{venue}</div>
          <div className="wefik-ticket-row">
            <div className="wefik-ticket-field">
              <div className="wefik-ticket-field-label">Date</div>
              <div className="wefik-ticket-field-value">{date}</div>
            </div>
            <div className="wefik-ticket-field">
              <div className="wefik-ticket-field-label">Time</div>
              <div className="wefik-ticket-field-value">{time}</div>
            </div>
            <div className="wefik-ticket-field">
              <div className="wefik-ticket-field-label">Seat</div>
              <div className="wefik-ticket-field-value">{seat}</div>
            </div>
            <div className="wefik-ticket-field">
              <div className="wefik-ticket-field-label">Gate</div>
              <div className="wefik-ticket-field-value">{gate}</div>
            </div>
          </div>
        </div>
        {/* Holes along the perforation */}
        <div className="wefik-ticket-perf" aria-hidden="true">
          {Array.from({ length: 7 }).map((_, i) => <div key={i} className="wefik-ticket-hole" />)}
        </div>
        <button
          type="button"
          className={cn('wefik-ticket-stub', tearing && 'wefik-ticket-torn')}
          data-torn={torn}
          onClick={tear}
          aria-pressed={torn}
        >
          <div className="wefik-ticket-code" aria-hidden="true">{code}</div>
          <div className="wefik-ticket-tear">{torn ? 'Torn' : 'Tear'} <span className="sr-only">off the stub</span></div>
        </button>
      </div>
    </>
  )
}
