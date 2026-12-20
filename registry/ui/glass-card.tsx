'use client'

import type { ReactNode } from 'react'
import { GlassSurface, type GlassSurfaceProps } from '@/components/ui/glass-surface'
import { cn } from '@/lib/utils'

export type GlassCardProps = GlassSurfaceProps & {
  /** Shown above the content. */
  header?: ReactNode
  /** Padding inside the card. */
  padded?: boolean
}

/**
 * A panel of liquid glass for grouping controls. Its rim bends what is behind it where the browser allows,
 * and a glint runs round the edge after the pointer. Cards wider than 420 pixels stay frosted, so a big panel stays cheap.
 */
export function GlassCard({ header, padded = true, refract = true, frost = 12, radius = 24, className, children, ...props }: GlassCardProps) {
  return (
    <GlassSurface {...props} data-glass-host="" refract={refract} frost={frost} radius={radius} className={cn(padded && 'p-5', className)}>
      {header && <div className="mb-3 text-sm font-semibold">{header}</div>}
      {children}
    </GlassSurface>
  )
}
