'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

type Action = { label: string; href: string }
type Service = { title: string; text: string; note?: string; image?: string }

export type ShowreelProps = Omit<React.ComponentProps<'section'>, 'children'> & {
  /** Videos (.mp4, .webm) or pictures. The reel in the headline cuts between them. */
  media: string[]
  /** The name at the top left. */
  brand?: React.ReactNode
  /** Links at the top. They are hidden on a phone. */
  links?: Action[]
  /** The button at the top and at the end. */
  action?: Action | null
  /** The first headline line: an upright part, then a part that tips into italic. */
  first?: [React.ReactNode, React.ReactNode]
  /** The second line: an italic part, then an upright one. The reel opens between them. */
  second?: [React.ReactNode, React.ReactNode]
  /** The line along the bottom of the first screen. */
  note?: React.ReactNode
  /** The heading and sentence over the services. */
  intro?: { title: React.ReactNode; text: React.ReactNode }
  services?: Service[]
  /** The sign-off under the services. */
  ending?: { title: React.ReactNode; text: React.ReactNode }
  /** The two ends of the last line. */
  footer?: React.ReactNode[]
  /** Typeface for the big words, as a CSS font-family. A tall, heavy, narrow one suits it. */
  font?: string
}

const defaultLinks = ['Films', 'Studio', 'Services', 'Jobs', 'Say hello'].map((label) => ({ label, href: '#' }))
const defaultServices: Service[] = [
  { title: 'Films', text: 'Brand films and short spots, written, shot and cut by one small team.', note: 'Six weeks from first call to final cut' },
  { title: 'Campaigns', text: 'One idea carried across screens, streets and feeds, with every size made properly.', note: 'Planned with your launch date' },
  { title: 'Identity', text: 'Names, marks and a voice your team can use without asking us first.', note: 'Handed over with a short, plain guide' },
]

const isVideo = (src: string) => /\.(mp4|webm)($|\?)/i.test(src)
const clamp = (value: number) => Math.max(0, Math.min(1, value))

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current'
const display = 'font-black uppercase [font-family:var(--display)]'
const drop = '[animation:wefik-showreel-drop_.8s_2s_cubic-bezier(.16,1,.3,1)_backwards] motion-reduce:[animation:none]'
const word = 'mx-[0.11em] inline-block transition-transform duration-700 ease-[cubic-bezier(.7,0,.2,1)] motion-reduce:transition-none'
const line = 'flex items-center justify-center overflow-clip px-[0.12em] py-[0.02em]'
const rise = 'flex flex-wrap items-center justify-center [animation:wefik-showreel-rise_1s_cubic-bezier(.16,1,.3,1)_backwards] motion-reduce:[animation:none] md:flex-nowrap'

/** A first screen whose headline opens to show a reel, which grows to fill the page as you scroll, then the services and a sign-off. */
export function Showreel({
  media,
  brand = 'Loud Harbour',
  links = defaultLinks,
  action = { label: 'Tell us about it', href: '#' },
  first = ['No more', 'quiet launches.'],
  second = ['Make', 'some noise'],
  note = 'A film and brand studio in Lisbon, Leeds and Oslo.',
  intro = { title: 'Three things, done properly', text: 'We are a studio of nine. The people you meet on the first call are the people who make the work.' },
  services = defaultServices,
  ending = { title: 'Got something worth shouting about?', text: 'Tell us what you are launching and when. We reply within two working days.' },
  footer = ['Loud Harbour, Lisbon, Leeds and Oslo', 'hello@loudharbour.example'],
  font = 'var(--font-shoulders, "Big Shoulders"), "Big Shoulders", Impact, "Arial Narrow", sans-serif',
  className,
  style,
  ...props
}: ShowreelProps) {
  const track = useRef<HTMLDivElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const gap = useRef<HTMLSpanElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const reel = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const [open, setOpen] = useState(false)
  const [paused, setPaused] = useState(false)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(screen, { pauseWhenHidden: true })
  const running = motionSafe && onScreen && !paused
  const count = media.length

  // The gap opens once the words have risen into place.
  useEffect(() => {
    const timer = window.setTimeout(() => setOpen(true), motionSafe ? 1500 : 0)
    return () => window.clearTimeout(timer)
  }, [motionSafe])

  useEffect(() => {
    if (!running || count < 2) return
    const timer = window.setInterval(() => setAt((shot) => (shot + 1) % count), 1100)
    return () => window.clearInterval(timer)
  }, [running, count])

  // Only the video being shown plays.
  useEffect(() => {
    reel.current?.querySelectorAll('video').forEach((video) => {
      if (running && video.hasAttribute('data-on')) video.play()?.catch(() => {})
      else video.pause()
    })
  }, [at, running])

  // The reel sits in the gap at the top of the page and grows to the whole screen as the track scrolls past.
  const place = useCallback(() => {
    const stage = screen.current
    const hole = gap.current?.getBoundingClientRect()
    if (!stage || !hole || !frame.current || !reel.current || !track.current) return
    const box = stage.getBoundingClientRect()
    const travel = track.current.offsetHeight - stage.offsetHeight
    const linear = travel > 0 ? clamp(-track.current.getBoundingClientRect().top / travel / 0.8) : 0
    const t = linear * linear * (3 - 2 * linear)
    const mix = (from: number, to: number) => from + (to - from) * t
    const [W, H] = [stage.offsetWidth, stage.offsetHeight]
    const x = mix(hole.left - box.left, 0)
    const y = mix(hole.top - box.top, 0)
    const w = mix(hole.width, W)
    const h = mix(hole.height, H)
    const slant = hole.height * 0.19 * (1 - t)
    frame.current.style.clipPath = hole.width < 1 ? 'inset(50%)' : `polygon(${x + slant}px ${y}px,${x + w}px ${y}px,${x + w - slant}px ${y + h}px,${x}px ${y + h}px)`
    reel.current.style.transform = `translate(${x + w / 2 - W / 2}px,${y + h / 2 - H / 2}px) scale(${Math.max(w / W, h / H) || 0})`
  }, [])

  useEffect(() => {
    // Sizes the headline so its longer line just fits, counting the gap as already open.
    const fit = () => {
      const h1 = heading.current
      const stage = screen.current
      if (!h1 || !stage) return
      h1.style.fontSize = '100px'
      const wide = Math.max(...[...h1.querySelectorAll<HTMLElement>('[data-row]')].map((row) => [...row.children].reduce((sum, child) => sum + (child === gap.current ? 120 : (child as HTMLElement).offsetWidth + 22), 0)))
      h1.style.fontSize = stage.offsetWidth >= 768 && wide > 0 ? `${Math.min((100 * stage.offsetWidth * 0.94) / wide, stage.offsetHeight * 0.3)}px` : ''
      place()
    }
    fit()
    document.fonts?.ready.then(fit)
    const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver((entries) => (entries.some((entry) => entry.target === screen.current) ? fit() : place()))
    if (screen.current) sizes?.observe(screen.current)
    if (gap.current) sizes?.observe(gap.current)
    window.addEventListener('scroll', place, { capture: true, passive: true })
    return () => {
      sizes?.disconnect()
      window.removeEventListener('scroll', place, { capture: true })
    }
  }, [place, motionSafe])

  const tilt = open && '-skew-x-[11deg]'
  const button = `inline-flex min-h-12 items-center rounded-lg px-6 text-lg ${display} ${focus}`

  return (
    <section
      {...props}
      style={{ '--ink': '#0a0a09', '--paper': '#f6f6f1', '--display': font, ...style } as React.CSSProperties}
      className={cn('relative w-full bg-(--ink) text-(--paper)', className)}
    >
      <style href="wefik-showreel" precedence="default">{`
        @keyframes wefik-showreel-rise { from { translate: 0 105% } }
        @keyframes wefik-showreel-drop { from { opacity: 0; translate: 0 -100% } }
        @keyframes wefik-showreel-push { from { scale: 1.02 } to { scale: 1.14 } }
      `}</style>

      {/* The extra height is the scroll the reel grows over. With reduced motion there is none. */}
      <div ref={track} className={motionSafe ? 'h-[280svh]' : ''}>
        <div ref={screen} className="sticky top-0 h-svh min-h-[34rem] overflow-hidden">
          <header className={cn('absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-4 px-5 py-4 md:px-7', display, drop)}>
            <span className="text-2xl">{brand}</span>
            <nav aria-label="Main" className="hidden gap-7 font-extrabold md:flex">
              {links.map((item) => (
                <a key={item.label} href={item.href} className={cn('py-3', focus)}>
                  {item.label}
                </a>
              ))}
            </nav>
            {action && (
              <a href={action.href} className={cn('rounded-lg border border-current/35 px-3.5 py-2 text-sm font-extrabold', focus)}>
                {action.label}
              </a>
            )}
          </header>

          <h1 ref={heading} className={cn('absolute inset-0 flex flex-col items-center justify-center text-center text-[19vw] leading-[0.86] md:text-[min(8vw,22svh)]', display)}>
            <span className={line}>
              <span data-row="" className={rise}>
                <span className={word}>{first[0]}</span> <span className={cn(word, tilt)}>{first[1]}</span>
              </span>
            </span>{' '}
            <span className={line}>
              <span data-row="" className={cn(rise, '[animation-delay:.12s]')}>
                <span className={cn(word, tilt)}>{second[0]}</span>
                <span ref={gap} aria-hidden="true" className={cn('inline-block h-[0.74em] transition-[width] duration-700 ease-[cubic-bezier(.7,0,.2,1)] motion-reduce:transition-none', open ? 'w-[1.2em]' : 'w-0')} />{' '}
                <span className={word}>{second[1]}</span>
              </span>
            </span>
          </h1>

          <div className={cn('absolute inset-x-5 bottom-4 flex items-center justify-between gap-4 text-sm font-medium md:inset-x-7', drop)}>
            <span>{note}</span>
            {motionSafe && count > 1 && (
              <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)} className={cn('min-h-11 cursor-pointer', focus)}>
                {paused ? 'Play' : 'Pause'}
              </button>
            )}
          </div>

          <div ref={frame} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden" style={{ clipPath: 'inset(50%)' }}>
            <div ref={reel} className="absolute inset-0">
              {media.map((src, index) => {
                const on = index === at
                const shot = cn('absolute inset-0 size-full object-cover', on ? 'visible [animation:wefik-showreel-push_2.4s_linear_both] motion-reduce:[animation:none]' : 'invisible')
                return isVideo(src) ? (
                  <video key={src} src={src} data-on={on ? '' : undefined} muted loop playsInline preload="metadata" className={shot} />
                ) : (
                  <img key={src} src={src} alt="" data-on={on ? '' : undefined} className={shot} />
                )
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-(--paper) px-5 pt-[14svh] text-(--ink) md:px-7">
        <div className="mx-auto max-w-6xl">
          <h2 className={cn('max-w-[18ch] text-[clamp(2rem,3.6vw,3.2rem)] leading-none', display)}>{intro.title}</h2>
          <p className="mt-4 max-w-[34em] leading-relaxed text-(--ink)/70">{intro.text}</p>
          <ul className="mt-[8svh] grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-7">
            {services.map((service) => (
              <li key={service.title}>
                {service.image && <img src={service.image} alt="" loading="lazy" className="aspect-4/3 w-full rounded-md object-cover" />}
                <h3 className={cn('mt-4 mb-1.5 text-2xl', display)}>{service.title}</h3>
                <p className="leading-relaxed text-(--ink)/70">{service.text}</p>
                {service.note && <p className="mt-3.5 border-t border-(--ink)/15 pt-3 text-[0.8125rem] font-medium">{service.note}</p>}
              </li>
            ))}
          </ul>
          <div className="flex flex-col items-center py-[16svh] text-center">
            <h2 className={cn('max-w-[18ch] text-[clamp(2rem,3.6vw,3.2rem)] leading-none', display)}>{ending.title}</h2>
            <p className="mt-3.5 max-w-[30em] leading-relaxed text-(--ink)/70">{ending.text}</p>
            {action && (
              <a href={action.href} className={cn(button, 'mt-7 bg-(--ink) text-(--paper)')}>
                {action.label}
              </a>
            )}
          </div>
          <footer className="flex flex-wrap justify-between gap-3 border-t border-(--ink)/15 py-5 text-[0.8125rem]">
            {footer.map((part, index) => (
              <span key={index}>{part}</span>
            ))}
          </footer>
        </div>
      </div>
    </section>
  )
}
