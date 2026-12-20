'use client'

import { GlassButton, type GlassButtonProps } from '@/components/ui/glass-button'
import { GlassScene } from '../glass-scene'

export default function GlassButtonDemo(props: GlassButtonProps) {
  return (
    <GlassScene tone="violet">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <GlassButton {...props}>Save changes</GlassButton>
        <GlassButton theme={props.theme} size={props.size} shape={props.shape} refract={props.refract}>
          Cancel
        </GlassButton>
      </div>
    </GlassScene>
  )
}
