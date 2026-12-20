'use client'

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform, useVelocity } from 'motion/react'
import { useRef, type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { GlassSurface, type GlassSurfaceProps } from '@/components/ui/glass-surface'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

export interface GlassIconItem {
  label: string
  icon: ReactNode
}

export type GlassIconsProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  items: GlassIconItem[]
  /** Width and height of each lens in pixels. Keep it at 420 or less so it can refract. */
  size?: number
  /** Accessible name of the group. */
  label?: string
  /** The glass colours: follow the page's theme, or stay light or dark. */
  theme?: GlassSurfaceProps['theme']
}

/** How far a lens may move along one axis and still stay inside the stage. */
export function clampShift(shift: number, from: number, to: number, within: number, withinTo: number): number {
  return Math.max(within - from, Math.min(withinTo - to, shift))
}

function Lens({ item, size, theme, stage, motionSafe }: { item: GlassIconItem; size: number; theme: GlassSurfaceProps['theme']; stage: RefObject<HTMLDivElement | null>; motionSafe: boolean }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  // Moving fast, the lens draws out along its path like a drop, and wobbles back to round when it slows.
  const vx = useVelocity(x)
  const vy = useVelocity(y)
  const heading = useRef(0)
  const angle = useTransform(() => {
    const speed = Math.hypot(vx.get(), vy.get())
    if (speed > 80) heading.current = Math.atan2(vy.get(), vx.get())
    return heading.current
  })
  const pull = useTransform(() => Math.min(Math.hypot(vx.get(), vy.get()) / 2600, 0.26))
  const stretch = useSpring(pull, { stiffness: 420, damping: 13 })
  const long = useTransform(stretch, (value) => 1 + value)
  const narrow = useTransform(stretch, (value) => 1 - value * 0.55)
  const back = useTransform(angle, (value) => -value)
  const drop = useMotionTemplate`rotate(${angle}rad) scale(${long}, ${narrow}) rotate(${back}rad)`

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const bounds = stage.current?.getBoundingClientRect()
    if (!bounds || event.defaultPrevented) return
    if (event.key === 'Home') {
      x.set(0)
      y.set(0)
      event.preventDefault()
      return
    }
    const step = event.shiftKey ? 32 : 8
    const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key]
    if (!move) return
    const box = event.currentTarget.getBoundingClientRect()
    x.set(x.get() + clampShift(move[0], box.left, box.right, bounds.left, bounds.right))
    y.set(y.get() + clampShift(move[1], box.top, box.bottom, bounds.top, bounds.bottom))
    event.preventDefault()
  }

  return (
    <motion.div
      role="group"
      aria-roledescription="movable lens"
      aria-label={item.label}
      tabIndex={0}
      title="Drag and release to return. Arrow keys nudge it, Home resets."
      drag
      dragConstraints={stage}
      dragElastic={0.25}
      dragMomentum={false}
      dragSnapToOrigin
      dragTransition={{ bounceStiffness: 420, bounceDamping: 34 }}
      transition={motionSafe ? undefined : { duration: 0 }}
      whileDrag={{ scale: motionSafe ? 1.08 : 1, zIndex: 4, cursor: 'grabbing' }}
      onKeyDown={onKeyDown}
      data-glass-host=""
      style={{ x, y, width: size, height: size, touchAction: 'none' }}
      className="relative shrink-0 cursor-grab rounded-full outline-none select-none focus-visible:outline-none! focus-visible:ring-2 focus-visible:ring-white/80"
    >
      <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full" style={motionSafe ? { transform: drop } : undefined}>
        <GlassSurface as="span" refract theme={theme} radius={size / 2} className="absolute inset-0" />
      </motion.span>
      <span className="pointer-events-none absolute inset-0 grid content-center justify-items-center gap-1 text-[13px] leading-tight font-medium text-white" style={{ textShadow: '0 2px 9px rgb(0 0 0 / 0.35)' }}>
        <span aria-hidden="true" className="grid size-9 place-items-center [&>svg]:size-full">
          {item.icon}
        </span>
        {item.label}
      </span>
    </motion.div>
  )
}

/** Glass lenses you can drag around a stage. Let go and they spring back; arrow keys nudge them. */
export function GlassIcons({ items, size = 104, label = 'Glass icons', theme = 'auto', className, ...props }: GlassIconsProps) {
  const motionSafe = useMotionSafe()
  const stage = useRef<HTMLDivElement>(null)

  return (
    <div
      {...props}
      ref={stage}
      role="group"
      aria-label={label}
      data-motion={motionSafe ? 'on' : 'off'}
      className={cn('relative isolate flex items-center justify-center gap-6', className)}
    >
      {items.map((item) => (
        <Lens key={item.label} item={item} size={size} theme={theme} stage={stage} motionSafe={motionSafe} />
      ))}
    </div>
  )
}
