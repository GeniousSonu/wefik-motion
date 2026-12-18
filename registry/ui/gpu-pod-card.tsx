'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const styleId = 'wefik-gpu-pod-style'
const css = `
@keyframes wefik-gpu-spin { to { transform: rotate(360deg); } }
@keyframes wefik-gpu-ping { 0% { transform: scale(1); opacity: 0.6; } 100% { transform: scale(2.6); opacity: 0; } }
.wefik-gpu { --surface: #fafafa; --panel: #ffffff; --ink: #0a0a0a; --muted: #737373; --line: rgba(0, 0, 0, 0.07); --btn: #0a0a0a; --btn-ink: #ffffff; --led: #22c55e;
  --m1: #f4f4f5; --m2: #d4d4d8; --m3: #a1a1aa; --edge: #a1a1aa; --blade: #71717a; --housing: #27272a; --fin: #d4d4d8; --lip: #a1a1aa; --screw: #52525b; --hub1: #f4f4f5; --hub2: #a1a1aa; --cable: #3f3f46;
  position: relative; border-radius: var(--r); background: var(--surface); color: var(--ink); padding: 12px; box-shadow: 0 0 0 1px var(--line), var(--lift); transition: box-shadow 0.4s ease, transform 0.4s cubic-bezier(0.22, 1, 0.36, 1); }
.dark .wefik-gpu { --surface: #171717; --panel: #0a0a0a; --ink: #fafafa; --muted: #a3a3a3; --line: rgba(255, 255, 255, 0.09); --btn: #fafafa; --btn-ink: #0a0a0a; }
.wefik-gpu[data-shadow="none"] { --lift: 0 0 0 0 transparent; }
.wefik-gpu[data-shadow="soft"] { --lift: 0 1px 2px rgba(0, 0, 0, 0.05), 0 12px 30px -14px rgba(0, 0, 0, 0.25); }
.wefik-gpu[data-shadow="strong"] { --lift: 0 2px 4px rgba(0, 0, 0, 0.08), 0 30px 60px -20px rgba(0, 0, 0, 0.5); }
.wefik-gpu[data-on="true"] { transform: translateY(-3px); }
.wefik-gpu[data-finish="graphite"] { --m1: #52525b; --m2: #3f3f46; --m3: #27272a; --edge: #18181b; --blade: #a1a1aa; --housing: #09090b; --fin: #3f3f46; --lip: #18181b; --screw: #a1a1aa; --hub1: #e4e4e7; --hub2: #71717a; --cable: #27272a; }
.wefik-gpu[data-finish="copper"] { --m1: #fde8d8; --m2: #eba87c; --m3: #bd7248; --edge: #bd7248; --blade: #8a5232; --housing: #2b1a12; --fin: #eba87c; --lip: #bd7248; --screw: #5c3520; --hub1: #fde8d8; --hub2: #bd7248; --cable: #3b2a20; }
.wefik-gpu-panel { position: relative; overflow: hidden; border-radius: var(--pr); background: var(--panel); box-shadow: 0 0 0 1px var(--line); padding: 8px; }
.wefik-gpu-glow { position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity 0.7s ease; background: radial-gradient(ellipse 60% 55% at 45% 55%, color-mix(in srgb, var(--led) 16%, transparent), transparent 70%); }
.wefik-gpu[data-on="true"] .wefik-gpu-glow { opacity: 1; }
.wefik-gpu-chip { position: absolute; top: 14px; left: 14px; z-index: 1; display: inline-flex; align-items: center; gap: 7px; border-radius: 999px; padding: 4px 10px 4px 8px; font-size: 11px; font-weight: 500; letter-spacing: 0.02em; color: var(--chip, var(--muted)); background: color-mix(in srgb, var(--panel) 80%, transparent); box-shadow: 0 0 0 1px var(--line); backdrop-filter: blur(6px); }
.wefik-gpu-dot { position: relative; width: 6px; height: 6px; border-radius: 50%; background: #a3a3a3; transition: background 0.4s ease; }
.wefik-gpu[data-on="true"] .wefik-gpu-dot { background: var(--led); }
.wefik-gpu[data-on="true"][data-active="true"] .wefik-gpu-dot::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: var(--led); animation: wefik-gpu-ping 1.6s ease-out infinite; }
.wefik-gpu-body-text { padding: 20px 10px 8px; text-align: var(--align); }
.wefik-gpu-title { font-size: 1.25rem; font-weight: 600; letter-spacing: -0.02em; line-height: 1.2; }
.wefik-gpu-desc { margin-top: 8px; font-size: 0.875rem; line-height: 1.6; color: var(--muted); text-wrap: pretty; }
.wefik-gpu-btn { margin-top: 20px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; border-radius: var(--br); padding: 10px 20px; font-size: 0.875rem; font-weight: 500; cursor: pointer; border: 1px solid transparent; transition: transform 0.2s ease, box-shadow 0.3s ease; }
.wefik-gpu[data-full="true"] .wefik-gpu-btn { display: flex; width: 100%; }
.wefik-gpu-btn[data-variant="solid"] { background: var(--btn); color: var(--btn-ink); box-shadow: 0 10px 18px -8px color-mix(in srgb, var(--btn) 70%, transparent), inset 0 1px 0 rgba(255, 255, 255, 0.18); }
.wefik-gpu-btn[data-variant="outline"] { background: transparent; color: var(--btn); border-color: color-mix(in srgb, var(--btn) 45%, transparent); }
.wefik-gpu-btn[data-variant="soft"] { background: color-mix(in srgb, var(--btn) 11%, transparent); color: var(--btn); }
.wefik-gpu-btn:hover { transform: translateY(-1px); }
.wefik-gpu-btn:active { transform: translateY(0) scale(0.98); }
.wefik-gpu-btn:focus-visible { outline: 2px solid var(--btn); outline-offset: 3px; }
.wefik-gpu-arrow { transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1); }
.wefik-gpu-btn:hover .wefik-gpu-arrow, .wefik-gpu[data-on="true"] .wefik-gpu-arrow { transform: translateX(3px); }
.wefik-gpu-art * { transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s ease, filter 0.7s ease, fill 0.4s ease; }
.wefik-gpu-blades { transform-box: fill-box; transform-origin: center; animation: wefik-gpu-spin calc(1.1s / var(--k, 1)) linear infinite; animation-play-state: paused; }
.wefik-gpu[data-on="true"][data-active="true"] .wefik-gpu-blades { animation-play-state: running; }
.wefik-gpu-body { filter: drop-shadow(0 0 0 rgba(0, 0, 0, 0)); }
.wefik-gpu[data-on="true"] .wefik-gpu-body { transform: translate(-5px, -7px); filter: drop-shadow(13px 17px 11px rgba(0, 0, 0, 0.24)); }
.wefik-gpu-fins { transform: translateY(14px); opacity: 0; }
.wefik-gpu[data-on="true"] .wefik-gpu-fins { transform: translateY(0); opacity: 1; }
.wefik-gpu-lip { opacity: 0; }
.wefik-gpu[data-on="true"] .wefik-gpu-lip { opacity: 1; }
.wefik-gpu-pins { opacity: 0.55; }
.wefik-gpu[data-on="true"] .wefik-gpu-pins { opacity: 0; }
.wefik-gpu-cable { transform: translateX(-38px); }
.wefik-gpu[data-on="true"] .wefik-gpu-cable { transform: translateX(0); }
.wefik-gpu-led { fill: #a3a3a3; }
.wefik-gpu[data-on="true"] .wefik-gpu-led { fill: var(--led); filter: drop-shadow(0 0 4px var(--led)); }
@media (prefers-reduced-motion: reduce) { .wefik-gpu, .wefik-gpu *, .wefik-gpu-art * { transition: none !important; } .wefik-gpu-blades, .wefik-gpu-dot::after { animation: none !important; } }
`

export type GpuPodCardProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> & {
  /** Heading of the card. */
  title?: string
  /** Text under the heading. */
  description?: string
  /** Label of the button. */
  action?: string
  /** 1 is the default fan speed; 2 is twice as fast. */
  speed?: number
  /** Keep the pod powered up, as if it had already been deployed. */
  deployed?: boolean
  /** Material of the GPU. */
  finish?: 'silver' | 'graphite' | 'copper'
  /** Width of the card in pixels. */
  width?: number
  /** Corner radius of the card in pixels. */
  radius?: number
  /** Corner radius of the button in pixels. */
  buttonRadius?: number
  /** Strength of the shadow under the card. */
  shadow?: 'none' | 'soft' | 'strong'
  /** Where the text sits. */
  align?: 'left' | 'center'
  /** Look of the button. */
  buttonStyle?: 'solid' | 'outline' | 'soft'
  /** Stretch the button across the card. */
  fullWidth?: boolean
  /** An arrow after the label that nudges forward when the pod powers up. */
  arrow?: boolean
  /** A small chip on the picture that says whether the pod is running. */
  status?: boolean
  /** Chip text while the pod is on standby. */
  standbyLabel?: string
  /** Chip text while the pod is running. */
  runningLabel?: string
  /** Colour of the card, as a hex value. White or near black to match the theme when left out. */
  surface?: string
  /** Colour behind the picture. */
  panel?: string
  /** Colour of the heading. */
  textColor?: string
  /** Colour of the button, as a hex value. Black on light pages and white on dark ones when left out. */
  buttonColor?: string
  /** Colour of the button label. */
  buttonTextColor?: string
  /** Colour of the status light and the glow behind the GPU. */
  ledColor?: string
  /** Colour of the fan blades. The finish decides when left out. */
  bladeColor?: string
  /** Called when the button is pressed. */
  onAction?: () => void
}

/** Black or white, whichever reads better on a hex colour. Anything that is not a hex colour returns nothing, so the theme's own text colour stays. */
function readableOn(colour: string): string | undefined {
  const hex = colour.trim().replace('#', '')
  const full = hex.length === 3 ? [...hex].map((digit) => digit + digit).join('') : hex
  if (!/^[0-9a-f]{6}$/i.test(full)) return undefined
  const [r, g, b] = [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16) / 255).map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#0a0a0a' : '#ffffff'
}

const blade = 'M0 -7 C 7 -12 17 -23 10 -30 C 4 -33 -3 -28 -5 -19 C -5 -13 -3 -9 0 -7 Z'
const fan = [112, 200]
const fins = Array.from({ length: 19 }, (_, index) => 58 + index * 10)

export function GpuPodCard({
  title = 'GPU Pods',
  description = 'Deploy a dedicated GPU environment for AI development, testing, and model fine-tuning.',
  action = 'Deploy Pod',
  speed = 1,
  deployed = false,
  finish = 'silver',
  width = 320,
  radius = 24,
  buttonRadius = 12,
  shadow = 'soft',
  align = 'left',
  buttonStyle = 'solid',
  fullWidth = false,
  arrow = true,
  status = true,
  standbyLabel = 'Standby',
  runningLabel = 'Running',
  surface,
  panel,
  textColor,
  buttonColor,
  buttonTextColor,
  ledColor = '#22c55e',
  bladeColor,
  onAction,
  className,
  style,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: GpuPodCardProps) {
  const element = useRef<HTMLDivElement>(null)
  const onScreen = useOnScreen(element)
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  // The pod powers up while it is hovered or focused, and stays up once the button has been pressed.
  const [near, setNear] = useState(false)
  const [pinned, setPinned] = useState(false)
  const on = deployed || near || pinned
  const vars: Record<string, string | number> = { width, '--r': `${radius}px`, '--pr': `${Math.max(6, radius - 8)}px`, '--br': `${buttonRadius}px`, '--k': speed, '--align': align, '--led': ledColor }
  // A colour picked for the card or the button also picks a readable text colour, unless one is given.
  const ink = textColor || (surface ? readableOn(surface) : undefined)
  const panelInk = panel ? readableOn(panel) : undefined
  const buttonInk = buttonTextColor || (buttonColor ? readableOn(buttonColor) : undefined)
  if (surface) vars['--surface'] = surface
  if (panel) vars['--panel'] = panel
  if (ink) {
    vars['--ink'] = ink
    vars['--muted'] = `color-mix(in srgb, ${ink} 62%, transparent)`
    vars['--line'] = `color-mix(in srgb, ${ink} 10%, transparent)`
  }
  if (panelInk) vars['--chip'] = `color-mix(in srgb, ${panelInk} 65%, transparent)`
  if (buttonColor) vars['--btn'] = buttonColor
  if (buttonInk) vars['--btn-ink'] = buttonInk
  if (bladeColor) vars['--blade'] = bladeColor

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const element = document.createElement('style')
    element.id = styleId
    element.textContent = css
    document.head.appendChild(element)
  }, [])

  return (
    <div
      {...props}
      ref={element}
      data-slot="gpu-pod-card"
      data-on={on}
      data-active={onScreen}
      data-finish={finish}
      data-shadow={shadow}
      data-full={fullWidth}
      style={{ ...vars, ...style } as React.CSSProperties}
      onPointerEnter={(event) => {
        setNear(true)
        onPointerEnter?.(event)
      }}
      onPointerLeave={(event) => {
        setNear(false)
        onPointerLeave?.(event)
      }}
      onFocus={(event) => {
        setNear(true)
        onFocus?.(event)
      }}
      onBlur={(event) => {
        setNear(false)
        onBlur?.(event)
      }}
      className={cn('wefik-gpu max-w-full', className)}
    >
      <div className="wefik-gpu-panel">
        <span aria-hidden="true" className="wefik-gpu-glow" />
        {status && (
          <span aria-hidden="true" className="wefik-gpu-chip">
            <span className="wefik-gpu-dot" />
            {on ? runningLabel : standbyLabel}
          </span>
        )}
        <svg viewBox="0 0 360 190" role="img" aria-label={on ? 'A GPU plugged in with its fans spinning' : 'A GPU on standby'} className="wefik-gpu-art relative block h-auto w-full overflow-visible pt-6">
          <defs>
            <linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--m1)' }} />
              <stop offset="0.55" style={{ stopColor: 'var(--m2)' }} />
              <stop offset="1" style={{ stopColor: 'var(--m3)' }} />
            </linearGradient>
            <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--cable)' }} />
              <stop offset="1" style={{ stopColor: 'var(--housing)' }} />
            </linearGradient>
            <radialGradient id={`${id}h`} cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" style={{ stopColor: 'var(--hub1)' }} />
              <stop offset="1" style={{ stopColor: 'var(--hub2)' }} />
            </radialGradient>
          </defs>

          {/* The wall plate the cable plugs into. */}
          <g>
            <rect x="304" y="68" width="48" height="60" rx="9" fill="var(--panel)" stroke="var(--m2)" strokeWidth="1.5" />
            {[
              [312, 76],
              [344, 76],
              [312, 120],
              [344, 120],
            ].map(([x, y]) => (
              <circle key={`${x}${y}`} cx={x} cy={y} r="2.6" fill="var(--m2)" />
            ))}
            <circle cx="328" cy="98" r="11" fill="var(--m1)" stroke="var(--m2)" opacity="0.7" />
          </g>

          {/* The cable slides out from behind the card and into the plate. */}
          <g className="wefik-gpu-cable">
            <rect x="268" y="93" width="52" height="10" fill={`url(#${id}b)`} />
            <rect x="316" y="88" width="20" height="20" rx="4" fill="var(--housing)" />
            <rect x="321" y="94" width="10" height="8" rx="2" fill="var(--cable)" />
          </g>

          <g className="wefik-gpu-body">
            <g className="wefik-gpu-fins" fill="var(--fin)">
              {fins.map((x) => (
                <rect key={x} x={x} y="32" width="6" height="16" rx="1.5" />
              ))}
            </g>
            <rect className="wefik-gpu-lip" x="40" y="146" width="232" height="12" rx="5" fill="var(--lip)" />
            <g className="wefik-gpu-pins" fill="var(--m3)">
              {fins.map((x) => (
                <rect key={x} x={x} y="152" width="3" height="10" />
              ))}
            </g>
            <rect x="38" y="46" width="236" height="104" rx="10" fill={`url(#${id}m)`} stroke="var(--edge)" strokeWidth="1.5" />
            <rect x="39.5" y="47.5" width="233" height="101" rx="9" fill="none" stroke="#fff" strokeOpacity="0.35" />
            {[
              [50, 58],
              [262, 58],
              [50, 138],
              [262, 138],
            ].map(([x, y]) => (
              <circle key={`${x}${y}`} cx={x} cy={y} r="3.2" fill="var(--screw)" />
            ))}
            <circle className="wefik-gpu-led" cx="156" cy="140" r="2.6" />

            {fan.map((x) => (
              <g key={x} transform={`translate(${x} 98)`}>
                <circle r="40" fill="var(--m1)" stroke="var(--edge)" strokeWidth="1.5" />
                <circle r="36" fill="var(--housing)" />
                <g className="wefik-gpu-blades">
                  <circle r="34" fill="none" />
                  {Array.from({ length: 9 }, (_, index) => (
                    <path key={index} d={blade} transform={`rotate(${index * 40})`} fill="var(--blade)" stroke="var(--m3)" strokeWidth="0.6" />
                  ))}
                </g>
                <circle r="9" fill={`url(#${id}h)`} stroke="var(--blade)" strokeWidth="1" />
                <circle r="3.4" fill="var(--screw)" />
              </g>
            ))}
          </g>
        </svg>
      </div>

      <div className="wefik-gpu-body-text">
        <h3 className="wefik-gpu-title">{title}</h3>
        <p className="wefik-gpu-desc">{description}</p>
        <button
          type="button"
          data-variant={buttonStyle}
          aria-pressed={pinned}
          onClick={() => {
            setPinned((current) => !current)
            onAction?.()
          }}
          className="wefik-gpu-btn"
        >
          {action}
          {arrow && (
            <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="wefik-gpu-arrow">
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          )}
        </button>
        <span className="sr-only" role="status">
          {on ? 'GPU pod powered on' : 'GPU pod on standby'}
        </span>
      </div>
    </div>
  )
}
