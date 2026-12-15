'use client'

import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const defaults = ['#a3e635', '#22d3ee', '#3f5c10']
const spots = ['20% 30%', '75% 20%', '55% 80%', '15% 85%']

export type AuroraBackgroundProps = React.ComponentProps<'div'> & {
  /** Any CSS colours. */
  colors?: string[]
  /** 0 stops the movement. */
  speed?: number
  /** 0 to 1. */
  intensity?: number
  /** Softness of the glow in pixels. */
  blur?: number
}

export function AuroraBackground({ colors = defaults, speed = 1, intensity = 0.6, blur = 64, className, children, ...props }: AuroraBackgroundProps) {
  const moving = useMotionSafe() && speed > 0
  const palette = colors.length ? colors : defaults

  return (
    <div {...props} className={cn('relative isolate overflow-hidden', className)}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1/4 -z-10"
        style={{
          opacity: intensity,
          filter: `blur(${blur}px)`,
          backgroundImage: spots
            .slice(0, Math.max(palette.length, 3))
            .map((at, index) => `radial-gradient(40% 35% at ${at}, ${palette[index % palette.length]}, transparent 70%)`)
            .join(', '),
          animationName: 'wefik-aurora',
          animationDuration: `${18 / (speed || 1)}s`,
          animationTimingFunction: 'ease-in-out',
          animationIterationCount: 'infinite',
          animationPlayState: moving ? 'running' : 'paused',
        }}
      />
      {children}
    </div>
  )
}
