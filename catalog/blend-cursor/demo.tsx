'use client'

import { Hint } from '../hint'
import { BlendCursor, type BlendCursorProps } from '@/components/ui/blend-cursor'

export default function BlendCursorDemo(props: BlendCursorProps) {
  return (
    <BlendCursor
      {...props}
      className="grid h-full w-full place-items-center bg-neutral-950"
    >
      <div className="space-y-6 text-center text-white select-none">
        <p className="text-xs tracking-[0.3em] text-neutral-400 uppercase"><Hint mouse="Move your cursor" touch="Swipe sideways" /></p>
        <h1 className="text-5xl font-bold leading-tight">
          Colour inversion<br />in real time
        </h1>
        <div className="flex gap-4 justify-center">
          <a href="#" className="px-6 py-2 rounded-full border border-white/30 hover:bg-white hover:text-black transition-colors">
            Hover me
          </a>
          <a href="#" className="px-6 py-2 rounded-full bg-white text-black">
            And me
          </a>
        </div>
      </div>
    </BlendCursor>
  )
}
