'use client'

import { useWasp } from '@/hooks/wefik/use-wasp'
import { enter } from '@/lib/wefik/wasp'

export default function Menu() {
  const root = useWasp<HTMLUListElement>(() => {
    enter('li', 'rise', { stagger: 0.08 })
  })

  return (
    <ul ref={root} className="w-full max-w-xs space-y-2">
      {['Sourdough', 'Rye', 'Focaccia', 'Brioche'].map((bread) => (
        <li key={bread} className="rounded-xl bg-neutral-100 px-5 py-3 dark:bg-neutral-900">
          {bread}
        </li>
      ))}
    </ul>
  )
}
