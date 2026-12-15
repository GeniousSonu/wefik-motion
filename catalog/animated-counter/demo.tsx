'use client'

import { AnimatedCounter, type AnimatedCounterProps } from '@/components/ui/animated-counter'

export default function AnimatedCounterDemo(props: AnimatedCounterProps) {
  // A new key replays the effect whenever a control changes.
  return <AnimatedCounter key={JSON.stringify(props)} {...props} className="text-6xl font-bold" />
}
