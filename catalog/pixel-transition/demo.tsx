'use client'

import { useEffect, useRef, useState } from 'react'
import { PixelTransition, PixelView, type PixelTransitionProps } from '@/components/ui/pixel-transition'

const panels = [
  { key: 'a', label: 'Random', order: 'random' as const, src: '/images/mountains/alpine-dusk.webp', caption: 'Alpine Dusk' },
  { key: 'b', label: 'Centre', order: 'centre' as const, src: '/images/mountains/snow-summit.webp', caption: 'Snow Summit' },
  { key: 'c', label: 'Diagonal', order: 'diagonal' as const, src: '/images/mountains/rocky-spires.webp', caption: 'Rocky Spires' },
]

const AUTO_MS = 3400

export default function PixelTransitionDemo(props: PixelTransitionProps) {
  const [view, setView] = useState<string | number>('a')
  const [userPicked, setUserPicked] = useState(false)
  const inViewRef = useRef(false)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => { inViewRef.current = e.isIntersecting }, { threshold: 0.3 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    if (userPicked) return
    const id = setInterval(() => {
      if (!inViewRef.current) return
      setView((v) => {
        const idx = panels.findIndex((x) => x.key === v)
        return panels[(idx + 1) % panels.length].key
      })
    }, AUTO_MS)
    return () => clearInterval(id)
  }, [userPicked])

  const activeView = props.view ?? view
  const current = panels.find((p) => p.key === activeView) ?? panels[0]

  return (
    <div ref={containerRef} className="mx-auto w-full max-w-xl py-8">
      <PixelTransition
        {...props}
        view={activeView}
        staggerOrder={props.staggerOrder ?? current.order}
        className="overflow-hidden rounded-2xl"
      >
        {panels.map((p) => (
          <PixelView key={p.key} viewKey={p.key}>
            <div className="relative">
              <img
                src={p.src}
                alt={p.caption}
                className="h-[420px] w-full object-cover"
                draggable={false}
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent px-6 pb-5 pt-10">
                <p className="text-xs font-medium uppercase tracking-widest text-white/70">{p.label} order</p>
                <p className="text-lg font-semibold text-white">{p.caption}</p>
              </div>
            </div>
          </PixelView>
        ))}
      </PixelTransition>

      <div className="mt-5 flex justify-center gap-2">
        {panels.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => { setUserPicked(true); setView(p.key) }}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${activeView === p.key ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300'}`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  )
}
