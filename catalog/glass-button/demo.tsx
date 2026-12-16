'use client'

import { GlassButton, type GlassButtonProps } from '@/components/ui/glass-button'

export default function GlassButtonDemo(props: GlassButtonProps) {
  return (
    <div className="grid w-full max-w-sm place-items-center rounded-3xl bg-gradient-to-br from-sky-400 via-blue-600 to-purple-600 p-10">
      <GlassButton {...props}>Save changes</GlassButton>
    </div>
  )
}
