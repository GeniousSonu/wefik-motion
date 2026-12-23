'use client'

import { useEffect, useRef, useState } from 'react'
import { CurtainTransition, CurtainView, type CurtainTransitionProps } from '@/components/ui/curtain-transition'

const views = [
  { key: 'valley', label: 'Valley', src: '/images/landscapes/dry-valley.webp', caption: 'Dry Valley' },
  { key: 'hills', label: 'Hills', src: '/images/landscapes/farm-hills.webp', caption: 'Farm Hills' },
  { key: 'road', label: 'Road', src: '/images/landscapes/dune-road.webp', caption: 'Dune Road' },
]

const AUTO_MS = 3200

export default function CurtainTransitionDemo(props: CurtainTransitionProps) {
  const [view, setView] = useState<string | number>('valley')
  const [userPicked, setUserPicked] = useState(false)
  const inViewRef = useRef(false)
  const containerRef = useRef<HTMLDivElement | null>(null)

  // Auto-advance while visible and not user-controlled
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
        const idx = views.findIndex((x) => x.key === v)
        return views[(idx + 1) % views.length].key
      })
    }, AUTO_MS)
    return () => clearInterval(id)
  }, [userPicked])

  const activeView = props.view ?? view

  return (
    <div ref={containerRef} className="mx-auto w-full max-w-xl py-8">
      <CurtainTransition {...props} view={activeView} className="overflow-hidden rounded-2xl">
        {views.map((v) => (
          <CurtainView key={v.key} viewKey={v.key}>
            <div className="relative">
              <img
                src={v.src}
                alt={v.caption}
                className="h-[420px] w-full object-cover"
                draggable={false}
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent px-6 pb-5 pt-10">
                <p className="text-lg font-semibold text-white">{v.caption}</p>
              </div>
            </div>
          </CurtainView>
        ))}
      </CurtainTransition>

      <div className="mt-5 flex justify-center gap-2">
        {views.map((v) => (
          <button
            key={v.key}
            type="button"
            onClick={() => { setUserPicked(true); setView(v.key) }}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${activeView === v.key ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-400'}`}
          >
            {v.label}
          </button>
        ))}
      </div>
    </div>
  )
}
