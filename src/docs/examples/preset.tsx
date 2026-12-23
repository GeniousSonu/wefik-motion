'use client'

import { useWasp } from '@/hooks/wefik/use-wasp'
import { play } from '@/lib/wefik/wasp-presets'

export default function Headline() {
  const root = useWasp<HTMLHeadingElement>((heading) => {
    const effect = play(heading, 'word-stagger', { stagger: 0.06 })
    return effect.revert
  })

  return (
    <h2 ref={root} className="max-w-md text-center text-4xl font-medium">
      Bread needs time more than it needs you.
    </h2>
  )
}
