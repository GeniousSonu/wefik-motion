'use client'

import { useEffect, useRef, useState } from 'react'
import { SlatTransition, SlatView, type SlatTransitionProps } from '@/components/ui/slat-transition'

const slides = [
  { key: 'one', label: '01', src: '/images/landscapes/heather-mist.webp', caption: 'Heather Mist' },
  { key: 'two', label: '02', src: '/images/landscapes/rolling-meadows.webp', caption: 'Rolling Meadows' },
  { key: 'three', label: '03', src: '/images/landscapes/golden-terraces.webp', caption: 'Golden Terraces' },
]

const AUTO_MS = 3000

export default function SlatTransitionDemo(props: SlatTransitionProps) {
  const [view, setView] = useState<string | number>('one')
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
        const idx = slides.findIndex((x) => x.key === v)
        return slides[(idx + 1) % slides.length].key
      })
    }, AUTO_MS)
    return () => clearInterval(id)
  }, [userPicked])

  const activeView = props.view ?? view

  return (
    <div ref={containerRef} className="mx-auto w-full max-w-xl py-8">
      <SlatTransition {...props} view={activeView} className="overflow-hidden rounded-2xl">
        {slides.map((s) => (
          <SlatView key={s.key} viewKey={s.key}>
            <div className="relative">
              <img
                src={s.src}
                alt={s.caption}
                className="h-[420px] w-full object-cover"
                draggable={false}
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent px-6 pb-5 pt-10">
                <p className="text-xs font-medium uppercase tracking-widest text-white/70">{s.label}</p>
                <p className="text-lg font-semibold text-white">{s.caption}</p>
              </div>
            </div>
          </SlatView>
        ))}
      </SlatTransition>

      <div className="mt-5 flex justify-center gap-3">
        {slides.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => { setUserPicked(true); setView(s.key) }}
            className={`h-2 w-8 rounded-full transition-colors ${activeView === s.key ? 'bg-neutral-900 dark:bg-neutral-100' : 'bg-neutral-200 dark:bg-neutral-700'}`}
            aria-label={`Show slide ${s.label}`}
          />
        ))}
      </div>
    </div>
  )
}
