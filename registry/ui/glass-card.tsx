'use client'

import type { ReactNode } from 'react'
import { GlassSurface, type GlassSurfaceProps } from '@/components/ui/glass-surface'
import { cn } from '@/lib/utils'

export type GlassCardProps = Omit<GlassSurfaceProps, 'refract'> & {
  /** Shown above the content. */
  header?: ReactNode
  /** Padding inside the card. */
  padded?: boolean
}

/** A panel for grouping controls. Plain glass only, so a screen full of cards stays cheap. */
export function GlassCard({ header, padded = true, radius = 24, className, children, ...props }: GlassCardProps) {
  return (
    <GlassSurface {...props} radius={radius} className={cn(padded && 'p-5', className)}>
      {header && <div className="mb-3 text-sm font-semibold">{header}</div>}
      {children}
    </GlassSurface>
  )
}
