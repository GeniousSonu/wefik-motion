'use client'

import { useRef } from 'react'
import { SmoothScroll, type SmoothScrollHandle, type SmoothScrollProps } from '@/components/ui/smooth-scroll'

const sections = [
  {
    id: 'intro',
    label: 'Intro',
    heading: 'A short history',
    body: 'The building was put up in 1912 as a grain store. It sat empty for forty years before the town bought it. The roof was replaced twice. The windows are the originals.',
  },
  {
    id: 'tours',
    label: 'Tours',
    heading: 'Guided tours',
    body: 'Tours run on Saturdays at 10 am and 2 pm. They last about 45 minutes. Booking is not required but groups of more than eight should call ahead.',
  },
  {
    id: 'events',
    label: 'Events',
    heading: 'Events this season',
    body: 'The main hall holds around 200 people. It is available for hire from September to May. The spring market runs for three weeks in April.',
  },
  {
    id: 'access',
    label: 'Access',
    heading: 'Getting here',
    body: 'The building is a ten-minute walk from the central station. There is a car park at the back open until 7 pm. Step-free access through the side entrance.',
  },
]

export default function SmoothScrollDemo(props: SmoothScrollProps) {
  const handle = useRef<SmoothScrollHandle>(null)

  return (
    <SmoothScroll ref={handle} {...props} scrollPage={false} className="relative h-[560px]" style={{ overflow: 'hidden auto' }}>
      {/* sticky nav */}
      <nav className="sticky top-0 z-10 flex gap-1 border-b border-neutral-200 bg-white/90 px-4 py-2 backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-950/90">
        {sections.map(({ id, label }) => (
          <a
            key={id}
            href={`#${id}`}
            onClick={(e) => {
              e.preventDefault()
              handle.current?.scrollTo(`#${id}`, { offset: 48 })
            }}
            className="rounded-md px-2.5 py-1 text-sm font-medium text-neutral-600 dark:text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 whitespace-nowrap"
          >
            {label}
          </a>
        ))}
      </nav>

      <div className="px-5" style={{ paddingBottom: 300 }}>
        {sections.map(({ id, heading, body }) => (
          <section key={id} id={id} style={{ paddingTop: 72, paddingBottom: 72 }}>
            <h2 className="mb-4 font-[family-name:var(--font-instrument-serif)] text-3xl font-normal text-neutral-900 dark:text-neutral-100">
              {heading}
            </h2>
            <p className="max-w-lg leading-relaxed text-neutral-600 dark:text-neutral-400">{body}</p>
          </section>
        ))}
      </div>
    </SmoothScroll>
  )
}
