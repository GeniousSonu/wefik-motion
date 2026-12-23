'use client'

import { MagneticButton } from '@/components/ui/magnetic-button'

export default function Buttons() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <MagneticButton>As it comes</MagneticButton>
      <MagneticButton className="rounded-lg bg-lime-400 text-lime-950">With classes</MagneticButton>
      <MagneticButton strength={0.9} className="rounded-none bg-orange-600 text-white">
        With a prop
      </MagneticButton>
    </div>
  )
}
