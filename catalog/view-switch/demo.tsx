'use client'

import { useEffect, useRef, useState } from 'react'
import { ViewSwitch, View, type ViewSwitchProps } from '@/components/ui/view-switch'

const tabs = [
  {
    key: 'walk',
    label: 'Walk',
    src: '/images/landscapes/green-ridges.webp',
    caption: 'Green Ridges',
    note: 'A 12 km loop starting at the old mill, up through the pine ridge and back along the river path.',
  },
  {
    key: 'recipe',
    label: 'Recipe',
    src: '/images/flowers/warm-daisies.webp',
    caption: 'Garden herbs',
    note: 'Roast the tomatoes at 200 C for 25 minutes. Add basil only after the heat is off.',
  },
  {
    key: 'record',
    label: 'Record',
    src: '/images/space/nebula-field.webp',
    caption: 'Nova Sound, 1974',
    note: 'Side B of the debut LP. Recorded in three sessions over two weeks at Studio 4, Berlin.',
  },
]

const AUTO_MS = 3600

export default function ViewSwitchDemo(props: ViewSwitchProps) {
  const [active, setActive] = useState<string | number>('walk')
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
      setActive((v) => {
        const idx = tabs.findIndex((x) => x.key === v)
        return tabs[(idx + 1) % tabs.length].key
      })
    }, AUTO_MS)
    return () => clearInterval(id)
  }, [userPicked])

  const activeKey = props.activeKey ?? active

  return (
    <div ref={containerRef} className="mx-auto w-full max-w-lg px-4 py-10">
      <div className="mb-5 flex gap-1 rounded-xl bg-neutral-100 p-1 dark:bg-neutral-800">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => { setUserPicked(true); setActive(t.key) }}
            className={`flex-1 rounded-lg py-1.5 text-sm font-medium transition-colors ${activeKey === t.key ? 'bg-white text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-neutral-100' : 'text-neutral-600 hover:text-neutral-700 dark:text-neutral-400'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <ViewSwitch {...props} activeKey={activeKey}>
        {tabs.map((t) => (
          <View key={t.key} viewKey={t.key}>
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-neutral-200 dark:bg-neutral-900 dark:ring-neutral-800">
              <img
                src={t.src}
                alt={t.caption}
                className="h-52 w-full object-cover"
                draggable={false}
              />
              <div className="p-5">
                <p className="mb-1 text-sm font-semibold text-neutral-900 dark:text-neutral-100">{t.caption}</p>
                <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{t.note}</p>
              </div>
            </div>
          </View>
        ))}
      </ViewSwitch>
    </div>
  )
}
