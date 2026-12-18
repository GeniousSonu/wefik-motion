'use client'

import { LiquidTextLoader, type LiquidTextLoaderProps } from '@/components/ui/liquid-text-loader'

export default function LiquidTextLoaderDemo(props: LiquidTextLoaderProps) {
  // A new key restarts the animation whenever the text or its settings change.
  return <LiquidTextLoader key={JSON.stringify(props)} {...props} />
}
