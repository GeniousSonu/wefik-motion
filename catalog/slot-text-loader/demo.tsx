'use client'

import { SlotTextLoader, type SlotTextLoaderProps } from '@/components/ui/slot-text-loader'

export default function SlotTextLoaderDemo(props: SlotTextLoaderProps) {
  // A new key restarts the animation whenever the text or its settings change.
  return <SlotTextLoader key={JSON.stringify(props)} {...props} />
}
