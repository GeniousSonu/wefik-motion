'use client'

import { Hint } from '../hint'
import { CursorSpotlight, type CursorSpotlightProps } from '@/components/ui/cursor-spotlight'

export default function CursorSpotlightDemo(props: CursorSpotlightProps) {
  return (
    <CursorSpotlight {...props} className="grid h-64 max-h-full w-full max-w-md place-items-center rounded-2xl border border-neutral-500/30">
      <div className="pointer-events-none text-center">
        <p className="text-[11px] tracking-[0.3em] text-muted uppercase"><Hint mouse="Move your mouse" touch="In the spotlight" /></p>
        <p className="mt-2 font-[family-name:var(--font-instrument-serif)] text-4xl leading-none italic">Look closer</p>
      </div>
    </CursorSpotlight>
  )
}
