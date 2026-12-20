'use client'

import { useEffect, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

// A dark card with a hot glow welling up from below and a funnel of fine lines that all run down into one point.
// Glossy orbs, each with an icon and a few sparks circling it, drift in from the edges and fall into the funnel,
// shrinking and fading as they go. The panel with the words leans towards the pointer.
const css = `
.wefik-vortex { --tx: 0; --ty: 0; }
.wefik-vortex-orb { animation: wefik-vortex-fall var(--cycle) cubic-bezier(0.55, 0, 0.8, 0.3) infinite; animation-delay: var(--delay); }
.wefik-vortex-spark { animation: wefik-vortex-spin var(--spin) linear infinite, wefik-vortex-bob var(--bob) ease-in-out infinite alternate; }
.wefik-vortex[data-paused] .wefik-vortex-orb, .wefik-vortex[data-paused] .wefik-vortex-spark { animation-play-state: paused; }
@keyframes wefik-vortex-fall {
  0% { translate: var(--x0) var(--y0); scale: 1; opacity: 0; }
  4% { opacity: 1; }
  22% { translate: 0 calc(var(--h) * 0.3); scale: 0.4; opacity: 0; }
  100% { translate: 0 calc(var(--h) * 0.3); scale: 0.4; opacity: 0; }
}
@keyframes wefik-vortex-spin { to { rotate: 360deg; } }
@keyframes wefik-vortex-bob { to { translate: 0 -0.5em; } }
`

// The funnel, drawn once: three rings seen at a slant, and curves from points round the rim down into the throat.
const W = 500
const H = 300
const throat = { x: 250, y: 296 }
const rim = Array.from({ length: 11 }, (_, i) => {
  const angle = Math.PI * (1 + i / 10)
  // Rounded, so the server and the browser write exactly the same numbers.
  return { x: Math.round((250 + 246 * Math.cos(angle)) * 10) / 10, y: Math.round((130 + 124 * Math.sin(angle)) * 10) / 10 }
})
const curves = rim.map(({ x, y }) => {
  // Each curve leaves the rim heading inwards, then bends to fall straight into the throat.
  const pull = (x - throat.x) * 0.15
  return `M${x} ${y}C${(x + (throat.x - x) * 0.45).toFixed(1)} ${(y + 40).toFixed(1)} ${(throat.x + pull).toFixed(1)} ${(throat.y - 120).toFixed(1)} ${throat.x} ${throat.y}`
})

const starts = [
  [-0.6, 0],
  [0.6, 0],
  [-0.3, -0.3],
  [0.3, -0.3],
  [-0.6, -0.15],
  [0.6, -0.15],
] as const

const glyph = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
// Plain original shapes, used when no icons are given.
const defaultIcons = [
  <svg key="spark" viewBox="0 0 24 24" {...glyph}>
    <path d="M12 3v18M3 12h18M6 6l12 12M18 6 6 18" />
  </svg>,
  <svg key="bolt" viewBox="0 0 24 24" {...glyph}>
    <path d="M13 3 5 14h6l-1 7 8-11h-6z" />
  </svg>,
  <svg key="leaf" viewBox="0 0 24 24" {...glyph}>
    <path d="M5 19C5 10 10 5 19 5c0 9-5 14-14 14zM5 19 13 11" />
  </svg>,
  <svg key="eye" viewBox="0 0 24 24" {...glyph}>
    <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>,
  <svg key="wave" viewBox="0 0 24 24" {...glyph}>
    <path d="M2 12c2.5-4 5-4 7.5 0s5 4 7.5 0 3.5-3 5-2" />
  </svg>,
  <svg key="grid" viewBox="0 0 24 24" {...glyph}>
    <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />
  </svg>,
]

export interface VortexCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** A small label above the heading. */
  tag?: React.ReactNode
  /** The heading. */
  title?: React.ReactNode
  /** Text under the heading. Wrap words in <strong> to light them up. */
  description?: React.ReactNode
  /** What rides inside the orbs. Up to six; plain shapes when left out. */
  icons?: React.ReactNode[]
  /** Colour of the glow and the orbs, as a hex value. */
  glowColor?: string
  /** Colour of the card, as a hex value. */
  backgroundColor?: string
  /** Width of the card in pixels. Everything inside scales with it. */
  width?: number
  /** Seconds for the whole round of orbs to fall in. */
  cycle?: number
  /** The panel leans towards the pointer. */
  tilt?: boolean
}

export function VortexCard({
  tag = '04. Habit',
  title = (
    <>
      Ship First, <br />
      Polish Later
    </>
  ),
  description = (
    <>
      A finished draft teaches you more than <strong>a perfect plan</strong>. Put it in front of people, then make it better.
    </>
  ),
  icons = defaultIcons,
  glowColor = '#c13f1f',
  backgroundColor = '#1e1e1e',
  width = 420,
  cycle = 24,
  tilt = true,
  className,
  style,
  ...props
}: VortexCardProps) {
  const root = useRef<HTMLDivElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root, { pauseWhenHidden: true })
  const height = width * 1.05
  const orbs = icons.slice(0, starts.length)

  // The lean: the pointer's place over the card, written straight to the element so nothing re-renders.
  useEffect(() => {
    const node = root.current
    if (!node || !tilt || !motionSafe || !window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return
    const move = (event: PointerEvent) => {
      const box = node.getBoundingClientRect()
      node.style.setProperty('--tx', (((event.clientY - box.top) / box.height - 0.5) * 30).toFixed(2))
      node.style.setProperty('--ty', (((event.clientX - box.left) / box.width - 0.5) * -30).toFixed(2))
    }
    const leave = () => {
      node.style.setProperty('--tx', '0')
      node.style.setProperty('--ty', '0')
    }
    node.addEventListener('pointermove', move)
    node.addEventListener('pointerleave', leave)
    return () => {
      node.removeEventListener('pointermove', move)
      node.removeEventListener('pointerleave', leave)
      leave()
    }
  }, [tilt, motionSafe])

  return (
    <div
      {...props}
      ref={root}
      data-paused={motionSafe && onScreen ? undefined : ''}
      className={cn('wefik-vortex relative isolate flex max-w-full shrink-0 items-center justify-center overflow-hidden rounded-[1.75em]', className)}
      style={
        {
          width,
          height,
          fontSize: width * 0.032,
          backgroundColor,
          perspective: '1200px',
          '--h': `${height}px`,
          ...style,
        } as React.CSSProperties
      }
    >
      <style href="wefik-vortex-card" precedence="default">
        {css}
      </style>

      {/* The glow wells up from below, as if the funnel were lit from inside. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage: `radial-gradient(ellipse 95% 70% at 50% 108%, ${glowColor} 0%, color-mix(in srgb, ${glowColor} 45%, transparent) 38%, transparent 72%)`,
        }}
      />

      {/* A ring of glow hugging the lower edges: a huge rounded box whose inner shadow only reaches into the card at the sides and bottom. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -z-10"
        style={{ width: '140%', height: '200%', left: '-20%', bottom: '-6%', borderRadius: width / 2, boxShadow: `inset 0 0 ${width / 6}px ${width / 10}px ${glowColor}` }}
      />

      <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-x-0 bottom-[-4%] -z-10 mx-auto w-[88%] opacity-[0.12]" fill="none" stroke="#fff">
        <ellipse cx="250" cy="130" rx="246" ry="124" strokeWidth="2" />
        <ellipse cx="250" cy="152" rx="160" ry="80" strokeWidth="1.6" />
        <ellipse cx="250" cy="188" rx="106" ry="54" />
        {curves.map((d) => (
          <path key={d} d={d} />
        ))}
        {rim.map(({ x, y }) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.8" fill="#fff" />
        ))}
      </svg>

      {/* The orbs fall into the funnel; a shade over the throat swallows them as they reach it. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {orbs.map((icon, i) => (
          <div
            key={i}
            className="wefik-vortex-orb absolute inset-x-0 bottom-[20%] mx-auto grid aspect-square w-[16.6%] place-items-center rounded-full text-white opacity-0"
            style={
              {
                '--x0': `${starts[i][0] * width}px`,
                '--y0': `${starts[i][1] * width}px`,
                '--cycle': `${cycle}s`,
                '--delay': `${(-cycle / orbs.length) * (orbs.length - i) + cycle * 0.04}s`,
                backgroundColor: glowColor,
                boxShadow: `0 -2px 12px -3px ${glowColor}, inset 0.5em -0.25em 0.15em 0 #fff2, inset 0 0 0.75em 0 #fffc, inset 0 0.4em 0.75em -0.4em #0008, inset 0 2em 0.75em -0.75em #0003`,
                animationPlayState: motionSafe ? undefined : 'paused',
              } as React.CSSProperties
            }
          >
            <span className="block size-[56%] [&>svg]:size-full">{icon}</span>
            {[0, 1, 2].map((s) => (
              <span
                key={s}
                className="wefik-vortex-spark absolute top-full left-1/2 h-px w-0.5 bg-white"
                style={
                  {
                    transformOrigin: `0 -${2.2 + s * 0.2}em`,
                    boxShadow: '0 0 4px 1px #fff',
                    scale: 1 - s * 0.15,
                    '--spin': `${8 + s * 3}s`,
                    '--bob': `${3 + s}s`,
                    animationDirection: s === 1 ? 'reverse' : undefined,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        ))}
        <div className="absolute inset-0 rounded-[33%]" style={{ boxShadow: `inset 0 ${height * 0.78}px ${height * 0.08}px ${-height * 0.18}px ${backgroundColor}` }} />
      </div>

      <div
        className="relative flex h-[86%] w-[86%] flex-col items-center rounded-[1.4em] border px-[1.4em] py-[0.8em] text-center transition-transform duration-500 ease-out"
        style={{
          borderColor: `color-mix(in srgb, ${glowColor} 55%, #ffffff00)`,
          transform: 'rotateX(calc(1deg * var(--tx))) rotateY(calc(1deg * var(--ty)))',
          backgroundImage: 'linear-gradient(calc(var(--ty) * 0.4deg), transparent 20%, rgb(255 255 255 / 0.06) 42%, rgb(255 255 255 / 0.02) 70%, transparent 90%)',
          boxShadow: `0 0 0 100vmax ${backgroundColor}`,
        }}
      >
        <span aria-hidden="true" className="pointer-events-none absolute -inset-[0.75em] rounded-[1.75em] border" style={{ borderColor: `color-mix(in srgb, ${glowColor} 33%, transparent)` }} />
        {tag && <span className="mb-[1.4em] rounded border border-white/20 px-2 py-1 text-[0.8em] text-white">{tag}</span>}
        <h2 className="m-0 bg-gradient-to-t from-white/55 to-white/85 bg-clip-text text-[3.6em] leading-[1.16] font-extrabold text-transparent">{title}</h2>
        <p className="mt-[1em] text-[1.3em] leading-[1.42] font-semibold text-white/55 [&_strong]:font-semibold [&_strong]:text-white/80">{description}</p>
      </div>
    </div>
  )
}
