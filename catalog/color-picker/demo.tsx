'use client'

import { ColorPicker, type ColorPickerProps } from '@/components/ui/color-picker'

export default function ColorPickerDemo(props: ColorPickerProps) {
  // A new key restarts the picker when the view or start colour changes. Theme and panel colour keep what was picked.
  return <ColorPicker key={`${props.mode}${props.defaultValue}`} {...props} />
}
