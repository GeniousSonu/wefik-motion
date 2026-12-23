'use client'

import { useState } from 'react'
import { HamburgerIcon, type HamburgerStyle } from '@/components/ui/hamburger-icon'

type Props = { morph?: HamburgerStyle; size?: number }

const MORPHS: HamburgerStyle[] = ['spin', 'squeeze', 'arrow', 'elastic']

export default function HamburgerIconDemo({ morph = 'spin', size = 24 }: Props) {
  const [openStates, setOpenStates] = useState<Record<HamburgerStyle, boolean>>({
    spin: false, squeeze: false, arrow: false, elastic: false,
  })
  const toggle = (s: HamburgerStyle) => setOpenStates((p) => ({ ...p, [s]: !p[s] }))

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-10 p-8">
      <div className="flex flex-col items-center gap-3">
        <HamburgerIcon open={openStates[morph]} onToggle={() => toggle(morph)} morph={morph} size={size} />
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {openStates[morph] ? 'Menu is open' : 'Menu is closed'}
        </p>
      </div>

      <div className="border-t border-neutral-100 dark:border-neutral-800 w-full" />

      <div className="grid grid-cols-4 gap-4 w-full">
        {MORPHS.map((s) => (
          <div key={s} className="flex flex-col items-center gap-2">
            <HamburgerIcon open={openStates[s]} onToggle={() => toggle(s)} morph={s} />
            <span className="text-xs text-neutral-600 dark:text-neutral-400">{s}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
