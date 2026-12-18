'use client'

import { FocusPullLoader, type FocusPullLoaderProps } from '@/components/ui/focus-pull-loader'

export default function FocusPullLoaderDemo(props: FocusPullLoaderProps) {
  // A new key restarts the animation whenever the text or its settings change.
  return <FocusPullLoader key={JSON.stringify(props)} {...props} />
}
