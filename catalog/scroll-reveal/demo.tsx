'use client'

import { ScrollReveal, type ScrollRevealProps } from '@/components/ui/scroll-reveal'

const stops = [
  { src: '/images/landscapes/misty-chapel.webp', label: 'Misty Chapel', note: 'Follow the river path north for 3 km. The chapel is set back from the road.' },
  { src: '/images/landscapes/storm-valley.webp', label: 'Storm Valley', note: 'The ridge walk takes about 90 minutes. Boots recommended after rain.' },
  { src: '/images/landscapes/heather-mist.webp', label: 'Heather Mist', note: 'Best light is in the hour before sunset. The car park closes at 8 pm.' },
  { src: '/images/mountains/alpine-green.webp', label: 'Alpine Green', note: 'An easy trail suitable for all fitness levels. Cafe at the trailhead.' },
]

export default function ScrollRevealDemo(props: ScrollRevealProps) {
  return (
    <div className="w-full" style={{ minHeight: 1600 }}>
      <ScrollReveal {...props} className="px-8 pb-6 pt-16 text-center">
        <h2 className="font-[family-name:var(--font-instrument-serif)] text-3xl font-normal text-neutral-900 dark:text-neutral-100">
          A walk through the valley
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          Four stops, one afternoon. Pack light and start before noon.
        </p>
      </ScrollReveal>

      <div className="mx-auto max-w-2xl px-6" style={{ marginTop: 48 }}>
        {stops.map(({ src, label, note }) => (
          <ScrollReveal key={label} {...props} className="mb-6 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-neutral-200 dark:bg-neutral-900 dark:ring-neutral-800">
            <img src={src} alt={label} className="h-52 w-full object-cover" />
            <div className="p-5">
              <p className="mb-1 text-sm font-semibold text-neutral-900 dark:text-neutral-100">{label}</p>
              <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{note}</p>
            </div>
          </ScrollReveal>
        ))}
      </div>

      <ScrollReveal {...props} className="mx-auto max-w-xl px-8 text-center" style={{ marginTop: 48 }}>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Total distance: 12 km. Allow 4 hours including stops.
        </p>
      </ScrollReveal>
    </div>
  )
}
