'use client'

import { useWasp } from '@/hooks/wefik/use-wasp'
import { timeline } from '@/lib/wefik/wasp'

export default function Invitation() {
  const root = useWasp(() => {
    // Calm: long, soft, little distance, and never two things starting at once.
    timeline({ defaults: { duration: 1.1, ease: 'outQuint' } })
      .to('.card', { y: [16, 0], opacity: [0, 1] })
      .to('.line', { scaleX: [0, 1] }, { at: '<0.5' })
      .to('.words', { opacity: [0, 1] }, { at: '<0.4' })
  })

  return (
    <div ref={root} className="w-full max-w-sm">
      <div className="card rounded-2xl bg-neutral-100 p-10 text-center dark:bg-neutral-900">
        <p className="text-2xl">Supper, at eight</p>
        <span className="line mx-auto my-5 block h-px w-24 bg-current" />
        <p className="words text-neutral-600 dark:text-neutral-400">Bring nothing but an appetite.</p>
      </div>
    </div>
  )
}
