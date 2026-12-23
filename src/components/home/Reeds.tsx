'use client'

import { useWasp } from '@/hooks/wefik/use-wasp'
import { animate, prefersReducedMotion, stagger } from '@/lib/wefik/wasp'
import { chase } from '@/lib/wefik/wasp-physics'

const COUNT = 61

/** A row of reeds behind the headline. They lean away from the mouse or a finger, and each swings back on its own spring. */
export function Reeds() {
  const root = useWasp<HTMLDivElement>((box) => {
    const stems = [...box.children] as HTMLElement[]
    // Grown from the middle outwards. They are there from the start, so nothing waits for this script.
    animate(stems, { scaleY: [0.35, 1] }, { ease: 'spring(90, 9)', stagger: stagger(0.022, { from: 'center' }) })
    if (prefersReducedMotion()) return
    const section = box.closest('section')!
    const swings = stems.map((stem, index) => chase(stem, { rotate: 0 }, { stiffness: 90 + (index % 5) * 14, damping: 7 }))
    const lean = (event: PointerEvent) => {
      const { left, width } = box.getBoundingClientRect()
      const at = ((event.clientX - left) / width) * (COUNT - 1)
      swings.forEach((swing, index) => {
        const away = index - at
        swing.to({ rotate: Math.sign(away || 1) * 32 * Math.exp(-(away * away) / 26) })
      })
    }
    const rest = () => swings.forEach((swing) => swing.to({ rotate: 0 }))
    section.addEventListener('pointermove', lean, { passive: true })
    section.addEventListener('pointerdown', lean, { passive: true })
    for (const over of ['pointerleave', 'pointerup', 'pointercancel']) section.addEventListener(over, rest)
    return () => {
      section.removeEventListener('pointermove', lean)
      section.removeEventListener('pointerdown', lean)
      for (const over of ['pointerleave', 'pointerup', 'pointercancel']) section.removeEventListener(over, rest)
    }
  })
  return (
    <div ref={root} data-stand aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 flex h-44 items-end justify-between [mask-image:linear-gradient(90deg,transparent,#000_12%_88%,transparent)] md:h-56">
      {Array.from({ length: COUNT }, (_, index) => (
        <span key={index} className="w-[3px] origin-bottom rounded-full bg-gradient-to-t from-transparent via-accent/45 to-accent" style={{ height: `${38 + ((index * 37) % 61)}%` }} />
      ))}
    </div>
  )
}
