'use client'

import { GlassButton, type GlassButtonProps } from '@/components/ui/glass-button'

export default function GlassButtonDemo(props: GlassButtonProps) {
  return (
    <div className="grid w-full max-w-sm place-items-center rounded-3xl bg-gradient-to-br from-amber-400 via-rose-500 to-indigo-600 p-8">
      <GlassButton {...props}>Save changes</GlassButton>
    </div>
  )
}
