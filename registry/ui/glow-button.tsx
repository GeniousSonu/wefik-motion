'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const styleId = 'wefik-glow-button-style'
// Everything that moves is opacity or transform, so the button stays cheap to animate.
const css = `
.wefik-glow { --h: 210; --r: 9999px; --bg: #fafafa; --ink: #171717; --rim: rgb(0 0 0 / 0.12); --hl1: #ffffff; --hl2: rgb(0 0 0 / 0.04); --drop: rgb(0 0 0 / 0.25);
  position: relative; isolation: isolate; display: inline-flex; align-items: center; gap: 0.6em; overflow: hidden; cursor: pointer; user-select: none; font-weight: 500; line-height: 1.2;
  color: var(--ink); background: var(--bg); border: 1px solid var(--rim); border-radius: var(--r);
  box-shadow: inset 0 1px 1px var(--hl1), inset 0 -10px 14px -8px var(--hl2), 0 6px 18px -8px var(--drop);
  transition: border-color 0.4s, background-color 0.4s, transform 0.15s; }
.dark .wefik-glow[data-tone="auto"], .wefik-glow[data-tone="dark"] { --bg: #101010; --ink: #f5f5f5; --rim: rgb(255 255 255 / 0.13); --hl1: rgb(255 255 255 / 0.2); --hl2: rgb(255 255 255 / 0.1); --drop: rgb(0 0 0 / 0.6); }
.wefik-glow[data-tone="light"] { --bg: #fafafa; --ink: #171717; --rim: rgb(0 0 0 / 0.12); --hl1: #ffffff; --hl2: rgb(0 0 0 / 0.04); --drop: rgb(0 0 0 / 0.25); }
.wefik-glow[data-size="sm"] { font-size: 0.8125rem; padding: 0.5em 0.9em 0.5em 0.8em; }
.wefik-glow[data-size="md"] { font-size: 0.9375rem; padding: 0.55em 1.1em 0.55em 0.95em; }
.wefik-glow[data-size="lg"] { font-size: 1.0625rem; padding: 0.65em 1.3em 0.65em 1.1em; }
.wefik-glow::after { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none; opacity: 0; transition: opacity 0.4s;
  background: linear-gradient(0deg, hsl(var(--h) 100% 68% / 0.6), hsl(var(--h) 100% 70% / 0.18) 45%, transparent 75%); }
.wefik-glow:hover, .wefik-glow:focus-visible, .wefik-glow[data-state="busy"] { border-color: hsl(var(--h) 100% 70% / 0.55); }
.wefik-glow:hover::after, .wefik-glow:focus-visible::after { opacity: 0.85; }
.wefik-glow[data-state="busy"]::after { opacity: 0.6; }
.wefik-glow:active { transform: scale(0.97); }
.wefik-glow:active::after { opacity: 1; }
.wefik-glow:focus-visible { outline: 2px solid hsl(var(--h) 100% 70%); outline-offset: 2px; }
.wefik-glow:disabled { cursor: not-allowed; opacity: 0.5; }
.wefik-glow-icon { width: 1.35em; height: 1.35em; flex: none; filter: drop-shadow(0 0 3px hsl(var(--h) 100% 70% / 0.5)); }
.wefik-glow[data-state="busy"] .wefik-glow-icon { animation: wefik-glow-flicker 1.2s linear infinite; }
.wefik-glow-label { display: grid; }
.wefik-glow-label > span { grid-area: 1 / 1; white-space: pre; transition: opacity 0.3s; }
.wefik-glow-label > span:last-child { opacity: 0; }
.wefik-glow[data-state="busy"] .wefik-glow-label > span:first-child { opacity: 0; }
.wefik-glow[data-state="busy"] .wefik-glow-label > span:last-child { opacity: 1; }
.wefik-glow:hover .wefik-glow-label { text-shadow: 0 0 8px hsl(var(--h) 100% 70% / 0.55); }
.wefik-glow-letter { display: inline-block; white-space: pre; animation: wefik-glow-wave 2s ease-in-out infinite; animation-delay: calc(var(--i) * 0.08s); }
.wefik-glow[data-state="busy"] .wefik-glow-letter { animation-duration: 1.1s; }
@keyframes wefik-glow-wave { 0%, 100% { opacity: 0.45; } 50% { opacity: 1; } }
@keyframes wefik-glow-flicker { 50% { opacity: 0.35; } }
@media (prefers-reduced-motion: reduce) { .wefik-glow-letter, .wefik-glow-icon { animation: none !important; } .wefik-glow, .wefik-glow::after, .wefik-glow-label > span { transition: none; } }
`

const radii = { pill: '9999px', rounded: '14px' }

function Letters({ text }: { text: string }) {
  return (
    <span aria-hidden="true">
      {[...text].map((letter, index) => (
        <span key={index} className="wefik-glow-letter" style={{ '--i': index } as React.CSSProperties}>
          {letter}
        </span>
      ))}
    </span>
  )
}

export type GlowButtonProps = Omit<React.ComponentProps<'button'>, 'children'> & {
  /** Label while idle. */
  label?: string
  /** Label while working. */
  loadingLabel?: string
  /** Colour of the glow, as a hue from 0 to 360. */
  hue?: number
  /** Holds the working state on or off. Leave it out to let a click start it for `duration`. */
  loading?: boolean
  /** Milliseconds a click keeps the button working. */
  duration?: number
  /** `auto` is a light button on light pages and a dark one on dark pages. */
  tone?: 'auto' | 'light' | 'dark'
  size?: 'sm' | 'md' | 'lg'
  /** Corner style. */
  shape?: keyof typeof radii
  /** Show the sparkle icon. */
  icon?: boolean
}

export function GlowButton({
  label = 'Generate',
  loadingLabel = 'Generating',
  hue = 210,
  loading,
  duration = 2500,
  tone = 'auto',
  size = 'md',
  shape = 'pill',
  icon = true,
  className,
  style,
  onClick,
  disabled,
  type = 'button',
  ...props
}: GlowButtonProps) {
  const [clicked, setClicked] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const busy = loading ?? clicked

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const element = document.createElement('style')
    element.id = styleId
    element.textContent = css
    document.head.appendChild(element)
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])

  const click = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (busy) return
    onClick?.(event)
    if (loading !== undefined || duration <= 0) return
    setClicked(true)
    timer.current = setTimeout(() => setClicked(false), duration)
  }

  return (
    <button
      {...props}
      type={type}
      disabled={disabled}
      aria-busy={busy}
      data-slot="glow-button"
      data-state={busy ? 'busy' : 'idle'}
      data-tone={tone}
      data-size={size}
      onClick={click}
      style={{ '--h': hue, '--r': radii[shape], ...style } as React.CSSProperties}
      className={cn('wefik-glow', className)}
    >
      {icon && (
        <svg className="wefik-glow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
          <path d="M20 3v4M22 5h-4M4 17v2M5 18H3" />
        </svg>
      )}
      <span className="sr-only">{busy ? loadingLabel : label}</span>
      {/* Both labels sit in one grid cell, so the button is as wide as the longer one and nothing jumps. */}
      <span className="wefik-glow-label">
        <Letters text={label} />
        <Letters text={loadingLabel} />
      </span>
    </button>
  )
}
