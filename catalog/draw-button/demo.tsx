'use client'

import { DrawButton, type DrawButtonProps } from '@/components/ui/draw-button'

export default function DrawButtonDemo({ strokeColor, strokeWidth = 1.5, duration = 0.45, size = 'md', radius = 'md', disabled = false }: DrawButtonProps & { disabled?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <DrawButton strokeColor={strokeColor} strokeWidth={strokeWidth} duration={duration} size={size} radius={radius} disabled={disabled}>
        Learn more
      </DrawButton>
      <DrawButton strokeColor={strokeColor} strokeWidth={strokeWidth} duration={duration} size={size} radius={radius} disabled={disabled}>
        View case study
      </DrawButton>
      <DrawButton strokeColor={strokeColor} strokeWidth={strokeWidth} duration={duration} size={size} radius={radius} disabled={disabled}>
        Read the docs
      </DrawButton>
    </div>
  )
}
