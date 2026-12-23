'use client'

import { useEffect, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const css = `
.wefik-kb { position: relative; overflow: hidden; }
.wefik-kb-slide { position: absolute; inset: 0; opacity: 0; transition: opacity var(--kb-fade, 1000ms) ease; will-change: opacity; }
.wefik-kb-slide[data-active="true"] { opacity: 1; z-index: 1; }
.wefik-kb-slide[data-leaving="true"] { opacity: 0; z-index: 0; }
.wefik-kb-slide img { width: 100%; height: 100%; object-fit: cover; display: block; will-change: transform; }
@keyframes wefik-kb-tl { from { transform: scale(1) translate(0%, 0%); } to { transform: scale(1.12) translate(-3%, -3%); } }
@keyframes wefik-kb-tr { from { transform: scale(1) translate(0%, 0%); } to { transform: scale(1.12) translate(3%, -3%); } }
@keyframes wefik-kb-bl { from { transform: scale(1.1) translate(2%, 2%); } to { transform: scale(1) translate(-1%, 1%); } }
@keyframes wefik-kb-br { from { transform: scale(1.1) translate(-2%, 2%); } to { transform: scale(1) translate(1%, 1%); } }
.wefik-kb-slide[data-active="true"] img { animation: var(--kb-anim) var(--kb-dur, 6000ms) linear forwards; }
@media (prefers-reduced-motion: reduce) { .wefik-kb-slide[data-active="true"] img { animation: none; } .wefik-kb-slide { transition: none; } }
.wefik-kb-dots { position: absolute; bottom: 12px; left: 50%; transform: translateX(-50%); display: flex; gap: 6px; z-index: 2; }
.wefik-kb-dot { width: 6px; height: 6px; border-radius: 50%; background: rgba(255,255,255,0.5); border: none; padding: 0; cursor: pointer; transition: background 0.2s, transform 0.2s; }
.wefik-kb-dot:hover, .wefik-kb-dot:focus-visible { background: white; outline: none; transform: scale(1.3); }
.wefik-kb-dot[aria-current="true"] { background: white; transform: scale(1.3); }
.wefik-kb-pause { position: absolute; top: 10px; right: 10px; z-index: 2; width: 32px; height: 32px; border-radius: 50%; background: rgba(0,0,0,0.3); border: none; color: white; cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 0; }
.wefik-kb-pause:hover, .wefik-kb-pause:focus-visible { background: rgba(0,0,0,0.55); outline: 2px solid white; outline-offset: 2px; }
`

const anims = ['wefik-kb-tl', 'wefik-kb-tr', 'wefik-kb-bl', 'wefik-kb-br']

export type KenBurnsSlide = {
  src: string
  alt: string
}

export type KenBurnsProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** Images for the slideshow. Two or more. */
  slides: KenBurnsSlide[]
  /** Time each slide stays (ms). */
  interval?: number
  /** Crossfade duration (ms). */
  fadeDuration?: number
  /** Show navigation dots. */
  dots?: boolean
  /** Show the pause button. */
  pauseButton?: boolean
}

export function KenBurns({
  slides,
  interval = 5000,
  fadeDuration = 1000,
  dots = true,
  pauseButton = true,
  className,
  style,
  ...props
}: KenBurnsProps) {
  const ref = useRef<HTMLDivElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(ref)
  const [current, setCurrent] = useState(0)
  const [leaving, setLeaving] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  const count = slides.length

  useEffect(() => {
    if (!onScreen || paused || !motionSafe || count < 2) return
    const timer = setInterval(() => {
      setCurrent((prev) => {
        setLeaving(prev)
        return (prev + 1) % count
      })
    }, interval)
    return () => clearInterval(timer)
  }, [onScreen, paused, motionSafe, count, interval])

  const goTo = (index: number) => {
    if (index === current) return
    setLeaving(current)
    setCurrent(index)
  }

  return (
    <>
      <style href="wefik-ken-burns" precedence="default">{css}</style>
      <div
        {...props}
        ref={ref}
        data-slot="ken-burns"
        className={cn('wefik-kb', className)}
        style={{ '--kb-fade': `${fadeDuration}ms`, ...style } as React.CSSProperties}
        aria-roledescription="slideshow"
        aria-label="Slideshow"
      >
        {slides.map((slide, index) => (
          <div
            key={slide.src}
            className="wefik-kb-slide"
            data-active={index === current}
            data-leaving={index === leaving}
            aria-hidden={index !== current}
            style={{ '--kb-anim': anims[index % anims.length], '--kb-dur': `${interval + fadeDuration}ms` } as React.CSSProperties}
          >
            <img src={slide.src} alt={slide.alt} draggable="false" />
          </div>
        ))}
        {dots && (
          <div className="wefik-kb-dots" role="tablist" aria-label="Slides">
            {slides.map((_, index) => (
              <button
                key={index}
                role="tab"
                aria-current={index === current ? 'true' : undefined}
                aria-label={`Slide ${index + 1}`}
                className="wefik-kb-dot"
                onClick={() => goTo(index)}
              />
            ))}
          </div>
        )}
        {pauseButton && (
          <button
            className="wefik-kb-pause"
            aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? (
              <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor" aria-hidden="true"><path d="M0 0l10 6-10 6z" /></svg>
            ) : (
              <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor" aria-hidden="true"><rect x="0" y="0" width="3.5" height="12" rx="1" /><rect x="6.5" y="0" width="3.5" height="12" rx="1" /></svg>
            )}
          </button>
        )}
      </div>
    </>
  )
}
