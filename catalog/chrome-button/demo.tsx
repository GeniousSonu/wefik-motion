'use client'

import { ChromeButton, type ChromeButtonProps } from '@/components/ui/chrome-button'

export default function ChromeButtonDemo(props: ChromeButtonProps) {
  // A new key remounts the shader when the shape of the button changes.
  return <ChromeButton key={props.viewMode} {...props} />
}
