'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'

const styleId = 'wefik-confetti-tick-style'
const CSS = `
@keyframes wefik-ctick-pop { 0%{transform:scale(0)} 60%{transform:scale(1.15)} 100%{transform:scale(1)} }
@keyframes wefik-ctick-fly {
  0%  { transform: translate(var(--tx0),var(--ty0)) scale(1); opacity: 1; }
  100%{ transform: translate(var(--tx1),var(--ty1)) scale(0.3); opacity: 0; }
}
.wefik-ctick-wrap {
  display: inline-flex; align-items: center; justify-content: center;
  position: relative; border-radius: 50%;
}
.wefik-ctick-circle {
  border-radius: 50%; background: #111; display: flex; align-items: center; justify-content: center;
}
.dark .wefik-ctick-circle { background: #f5f5f5; }
.wefik-ctick-circle[data-animate="true"] { animation: wefik-ctick-pop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
.wefik-ctick-svg path { stroke-dasharray: 24; stroke-dashoffset: 24; }
.wefik-ctick-circle[data-success="true"] .wefik-ctick-svg path { stroke-dashoffset: 0; }
.wefik-ctick-circle[data-animate="true"] .wefik-ctick-svg path {
  animation: none; stroke-dashoffset: 0; transition: stroke-dashoffset 0.35s cubic-bezier(0.22, 1, 0.36, 1) 0.2s;
}
.wefik-ctick-dot {
  position: absolute; border-radius: 50%;
  animation: wefik-ctick-fly 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  animation-delay: var(--delay, 0s);
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .wefik-ctick-circle { animation: none !important; }
  .wefik-ctick-svg path { transition: none !important; }
  .wefik-ctick-dot { animation: none !important; opacity: 0 !important; }
}
`

// 8 dots at equal angles
const DOTS = Array.from({ length: 8 }, (_, i) => {
  const angle = (i / 8) * Math.PI * 2
  const r = 1.8
  return {
    tx0: Math.cos(angle) * 0.5,
    ty0: Math.sin(angle) * 0.5,
    tx1: Math.cos(angle) * r,
    ty1: Math.sin(angle) * r,
    delay: i * 0.03,
    color: ['#fbbf24', '#34d399', '#60a5fa', '#f472b6', '#f59e0b', '#f87171', '#4ade80', '#fb923c'][i],
  }
})

export type ConfettiTickProps = {
  /** Whether to show and animate the tick. */
  success?: boolean
  /** px size of the whole component. */
  size?: number
  className?: string
}

export function ConfettiTick({ success = false, size = 64, className }: ConfettiTickProps) {
  const [key, setKey] = useState(0)
  const prevSuccess = useRef(false)
  const motionSafe = useMotionSafe()

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const el = document.createElement('style'); el.id = styleId; el.textContent = CSS
    document.head.appendChild(el)
  }, [])

  // Re-trigger animation on each true transition
  useEffect(() => {
    if (success && !prevSuccess.current) setKey((k) => k + 1)
    prevSuccess.current = success
  }, [success])

  const r = size / 2
  const strokeW = size / 16

  return (
    <span
      className={cn('wefik-ctick-wrap', className)}
      style={{ width: size, height: size }}
      data-slot="confetti-tick"
      aria-hidden="true"
    >
      <span
        className="wefik-ctick-circle"
        data-success={success ? 'true' : undefined}
        data-animate={success && motionSafe ? 'true' : undefined}
        key={key}
        style={{ width: size, height: size }}
      >
        <svg
          className="wefik-ctick-svg"
          width={size * 0.5}
          height={size * 0.5}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#fff"
          strokeWidth={strokeW * 2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 12l5 5L20 7" />
        </svg>
      </span>
      {/* Confetti dots — only shown when animating */}
      {success && motionSafe && DOTS.map((dot, i) => (
        <span
          key={`${key}-${i}`}
          className="wefik-ctick-dot"
          style={{
            '--tx0': `${dot.tx0 * r * 0.5}px`,
            '--ty0': `${dot.ty0 * r * 0.5}px`,
            '--tx1': `${dot.tx1 * r}px`,
            '--ty1': `${dot.ty1 * r}px`,
            '--delay': `${dot.delay}s`,
            width: size / 8,
            height: size / 8,
            background: dot.color,
          } as React.CSSProperties}
        />
      ))}
    </span>
  )
}
