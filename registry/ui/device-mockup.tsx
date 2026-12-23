'use client'

import { useWasp } from '@/hooks/wefik/use-wasp'
import { cn } from '@/lib/utils'
import { animate } from '@/lib/wefik/wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'

export type DeviceMockupProps = React.HTMLAttributes<HTMLDivElement> & {
  device?: 'laptop' | 'phone'
  /** What is on the screen: a picture, a video, a live component. */
  children: React.ReactNode
  /** Plays once when it is first seen, or follows the scrollbar. */
  motion?: 'view' | 'scroll' | 'none'
  /** Seconds the lid or the turn takes. */
  duration?: number
  /** Degrees the finished device is turned to the side. */
  turn?: number
  finish?: 'dark' | 'silver'
}

const finishes = {
  dark: { body: 'linear-gradient(#3f3f46, #27272a)', edge: '#18181b' },
  silver: { body: 'linear-gradient(#e7e5e4, #c8c5c1)', edge: '#a8a29e' },
}

export function DeviceMockup({ device = 'laptop', children, motion = 'view', duration = 1.5, turn = 0, finish = 'dark', className, style, ...props }: DeviceMockupProps) {
  const { body, edge } = finishes[finish]
  const root = useWasp<HTMLDivElement>(
    (element) => {
      if (motion === 'none') return
      const scrub = motion === 'scroll'
      const animation =
        device === 'laptop'
          ? animate('[data-lid]', { rotateX: [-88, 0] }, { duration, ease: scrub ? 'linear' : 'inOutQuint', autoplay: false })
          : animate('[data-phone]', { rotateY: [turn - 58, turn], rotateX: [16, 0], y: [60, 0] }, { duration, ease: scrub ? 'linear' : 'outQuint', autoplay: false })
      onScroll({ trigger: element, animation, ...(scrub ? { scrub: 0.3, start: 'top bottom', end: 'center center' } : { once: true, start: 'top 90%' }) })
    },
    [device, motion, duration, turn],
  )

  return (
    <div {...props} ref={root} data-slot="device-mockup" className={cn('@container w-full', device === 'laptop' ? 'max-w-2xl' : 'max-w-64', className)} style={{ perspective: 1600, ...style }}>
      {device === 'laptop' ? (
        <div className="transform-3d" style={{ transform: turn ? `rotateY(${turn}deg)` : undefined }}>
          <div data-lid className="relative mx-auto w-[84%] origin-bottom rounded-t-[2.2cqi] p-[1.2cqi] pb-[1.6cqi]" style={{ background: edge }}>
            <span aria-hidden="true" className="absolute top-[0.45cqi] left-1/2 size-[0.4cqi] -translate-x-1/2 rounded-full bg-white/25" />
            <div className="aspect-[16/10] overflow-hidden rounded-[0.8cqi] bg-black">{children}</div>
          </div>
          <div aria-hidden="true" className="relative h-[2.4cqi] rounded-b-[1.8cqi]" style={{ background: body, boxShadow: '0 1.6cqi 3cqi rgb(0 0 0 / 0.28)' }}>
            <span className="absolute top-0 left-1/2 h-[0.9cqi] w-[14%] -translate-x-1/2 rounded-b-[0.8cqi] bg-black/20" />
          </div>
        </div>
      ) : (
        <div data-phone className="relative rounded-[15cqi] p-[3.2cqi]" style={{ background: edge, transform: turn ? `rotateY(${turn}deg)` : undefined, boxShadow: `inset 0 0 0 1cqi ${finish === 'dark' ? '#3f3f46' : '#e7e5e4'}, 0 12cqi 24cqi rgb(0 0 0 / 0.25)` }}>
          <div className="aspect-[9/19] overflow-hidden rounded-[12cqi] bg-black">{children}</div>
          <span aria-hidden="true" className="absolute top-[6cqi] left-1/2 h-[7cqi] w-[28cqi] -translate-x-1/2 rounded-full bg-black" />
        </div>
      )}
    </div>
  )
}
