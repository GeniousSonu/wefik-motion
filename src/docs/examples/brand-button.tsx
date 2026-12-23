'use client'

import type { ComponentProps } from 'react'
import { MagneticButton } from '@/components/ui/magnetic-button'

/** The button our pages use. Its look is decided here, once. */
export default function BrandButton({ className = '', children = 'Book a table', ...props }: ComponentProps<typeof MagneticButton>) {
  return (
    <MagneticButton className={`bg-lime-500 px-8 font-semibold text-lime-950 dark:bg-lime-400 ${className}`} {...props}>
      {children}
    </MagneticButton>
  )
}
