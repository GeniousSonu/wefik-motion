'use client'

import { useWasp } from '@/hooks/wefik/use-wasp'
import { animate } from '@/lib/wefik/wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'

export default function Road() {
  const root = useWasp((box) => {
    onScroll({
      trigger: '.road',
      scroller: box,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.3,
      animation: animate('.wheel', { rotate: [0, 720], x: [-110, 110] }, { ease: 'linear', autoplay: false }),
    })
  })

  return (
    <div ref={root} tabIndex={0} role="region" aria-label="A box that scrolls" className="h-64 w-full max-w-md overflow-y-auto rounded-2xl bg-neutral-100 dark:bg-neutral-900">
      <div className="road h-[60rem]">
        <div className="sticky top-0 grid h-64 place-items-center">
          <p className="self-end text-sm">Scroll inside this box.</p>
          <div className="wheel size-20 rounded-full border-8 border-dashed border-lime-600 dark:border-lime-400" />
        </div>
      </div>
    </div>
  )
}
