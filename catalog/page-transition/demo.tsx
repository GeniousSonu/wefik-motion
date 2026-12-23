'use client'

import { useState } from 'react'
import { PageTransition, type PageTransitionProps } from '@/components/ui/page-transition'
import type { PageLook } from '@/lib/wefik/wasp-page'

const looks: PageLook[] = ['fade', 'slide', 'lift', 'zoom', 'wipe', 'iris', 'diagonal', 'shutter']

const pages = [
  { key: 'home', title: 'Home', body: 'A family bakery on the high street since 1973.' },
  { key: 'menu', title: 'Menu', body: 'Sourdough, rye, and seasonal pastries baked from 5 am.' },
  { key: 'story', title: 'Story', body: 'Three generations, the same recipe for the morning roll.' },
  { key: 'find', title: 'Find us', body: 'Corner of Mill Lane and Bridge Street. Open until 3 pm.' },
]

export default function PageTransitionDemo(props: Partial<PageTransitionProps>) {
  const [page, setPage] = useState('home')
  const [look, setLook] = useState<PageLook>('iris')

  const current = pages.find((p) => p.key === page) ?? pages[0]

  return (
    <div className="flex min-h-[500px] flex-col items-center justify-center gap-8 py-10">
      <div className="flex flex-wrap justify-center gap-1.5">
        {looks.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLook(l)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${look === l ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-400'}`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="w-full max-w-sm rounded-2xl bg-neutral-50 p-8 text-center dark:bg-neutral-900">
        <p className="mb-1 text-xs font-medium uppercase tracking-widest text-neutral-600 dark:text-neutral-400">{current.key}</p>
        <h3 className="mb-2 font-[family-name:var(--font-instrument-serif)] text-2xl font-normal text-neutral-900 dark:text-neutral-100">
          {current.title}
        </h3>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">{current.body}</p>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {pages.filter((p) => p.key !== page).map((p) => (
          <PageTransition
            key={p.key}
            look={look}
            duration={props.duration}
            onNavigate={() => setPage(p.key)}
            className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            {p.title}
          </PageTransition>
        ))}
      </div>

      <p className="text-xs text-neutral-600 dark:text-neutral-400">
        Browsers without view transitions swap at once.
      </p>
    </div>
  )
}
