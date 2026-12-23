'use client'

import { useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const css = `
.wefik-mask { position: relative; overflow: hidden; display: block; }
.wefik-mask img { display: block; width: 100%; height: 100%; object-fit: cover; transition: clip-path var(--mask-dur, 900ms) cubic-bezier(0.22, 1, 0.36, 1); }
.wefik-mask[data-shape="circle"][data-revealed="false"] img { clip-path: circle(0% at 50% 50%); }
.wefik-mask[data-shape="circle"][data-revealed="true"] img { clip-path: circle(75% at 50% 50%); }
.wefik-mask[data-shape="diamond"][data-revealed="false"] img { clip-path: polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%); }
.wefik-mask[data-shape="diamond"][data-revealed="true"] img { clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%); }
.wefik-mask[data-shape="blinds"][data-revealed="false"] img { clip-path: polygon(0 0, 20% 0, 20% 100%, 0 100%, 0 0, 20% 0, 20% 0, 40% 0, 40% 0, 60% 0, 60% 0, 80% 0, 80% 0, 100% 0, 100% 100%, 80% 100%, 80% 0, 60% 0, 60% 100%, 40% 100%, 40% 0, 20% 0, 20% 100%, 0 100%); }
.wefik-mask[data-shape="blinds"][data-revealed="true"] img { clip-path: polygon(0 0, 20% 0, 20% 100%, 0 100%, 0 0, 20% 0, 20% 0, 40% 0, 40% 100%, 60% 100%, 60% 0, 80% 0, 80% 100%, 100% 100%, 100% 100%, 80% 100%, 80% 0, 60% 0, 60% 100%, 40% 100%, 40% 0, 20% 0, 20% 100%, 0 100%); }
.wefik-mask[data-shape="wipe"][data-revealed="false"] img { clip-path: inset(0 100% 0 0); }
.wefik-mask[data-shape="wipe"][data-revealed="true"] img { clip-path: inset(0 0% 0 0); }
.wefik-mask[data-shape="iris"][data-revealed="false"] img { clip-path: inset(50% 50% 50% 50% round 50%); }
.wefik-mask[data-shape="iris"][data-revealed="true"] img { clip-path: inset(0% 0% 0% 0% round 0%); }
@media (prefers-reduced-motion: reduce) { .wefik-mask img { transition: none; } }
`

type Shape = 'circle' | 'diamond' | 'blinds' | 'wipe' | 'iris'

export type MaskRevealProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  src: string
  alt?: string
  /** Shape of the reveal mask. */
  shape?: Shape
  /** Duration of the reveal animation in ms. */
  duration?: number
  /** Controlled revealed state. Leave undefined to trigger on entering the viewport. */
  revealed?: boolean
}

export function MaskReveal({
  src,
  alt = '',
  shape = 'circle',
  duration = 900,
  revealed: controlledRevealed,
  className,
  style,
  ...props
}: MaskRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(ref)

  const revealed = controlledRevealed !== undefined ? controlledRevealed : (!motionSafe || onScreen)

  return (
    <>
      <style href="wefik-mask-reveal" precedence="default">{css}</style>
      <div
        {...props}
        ref={ref}
        data-slot="mask-reveal"
        data-shape={shape}
        data-revealed={revealed}
        className={cn('wefik-mask', className)}
        style={{ '--mask-dur': `${duration}ms`, ...style } as React.CSSProperties}
      >
        <img src={src} alt={alt} draggable="false" />
      </div>
    </>
  )
}
