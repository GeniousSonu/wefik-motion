'use client'

import { useWasp } from '@/hooks/wefik/use-wasp'
import { animate } from '@/lib/wefik/wasp'

export default function Card() {
  const root = useWasp((card) => {
    animate(card, { y: [40, 0], opacity: [0, 1] }, { duration: 0.6, ease: [0.16, 1, 0.3, 1] })
  })

  return (
    <div ref={root} className="rounded-2xl bg-neutral-100 px-10 py-8 dark:bg-neutral-900">
      Four numbers shape how I arrive.
    </div>
  )
}
