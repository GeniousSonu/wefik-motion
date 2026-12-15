'use client'

import { ColorPicker, type ColorPickerProps } from '@/components/ui/color-picker'

export default function ColorPickerDemo(props: ColorPickerProps) {
  // A new key restarts the picker, so a changed control or start colour applies at once.
  return <ColorPicker key={JSON.stringify(props)} {...props} />
}
