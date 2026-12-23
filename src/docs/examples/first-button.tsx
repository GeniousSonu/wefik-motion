'use client'

import { MagneticButton } from '@/components/ui/magnetic-button'

export default function Page() {
  return (
    <main className="grid place-items-center gap-6 text-center">
      <h2 className="text-3xl font-medium">My first moving page</h2>
      <MagneticButton>Get started</MagneticButton>
    </main>
  )
}
