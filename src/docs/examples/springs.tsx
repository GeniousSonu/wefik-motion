'use client'

import { useWasp } from '@/hooks/wefik/use-wasp'
import { chase } from '@/lib/wefik/wasp-physics'

export default function Follower() {
  const root = useWasp((field) => {
    const dot = chase('.dot', { x: 0, y: 0 }, { stiffness: 180, damping: 12 })
    const follow = (event: PointerEvent) => {
      const box = field.getBoundingClientRect()
      dot.to({ x: event.clientX - box.left - box.width / 2, y: event.clientY - box.top - box.height / 2 })
    }
    const rest = () => dot.to({ x: 0, y: 0 })
    field.addEventListener('pointermove', follow)
    field.addEventListener('pointerdown', follow)
    field.addEventListener('pointerleave', rest)
    return () => {
      field.removeEventListener('pointermove', follow)
      field.removeEventListener('pointerdown', follow)
      field.removeEventListener('pointerleave', rest)
    }
  })

  return (
    <div ref={root} className="grid h-56 w-full max-w-md touch-pan-y place-items-center overflow-hidden rounded-2xl bg-neutral-100 dark:bg-neutral-900">
      <span className="dot size-12 rounded-full bg-lime-500" />
    </div>
  )
}
