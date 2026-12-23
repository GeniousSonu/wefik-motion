'use client'

import { LayeredText, type LayeredTextProps } from '@/components/ui/layered-text'

export default function LayeredTextDemo({ fontSize = 150, ...props }: LayeredTextProps & { fontSize?: number }) {
  return (
    <div className="grid size-full place-items-center overflow-hidden">
      <LayeredText {...props} style={{ fontSize: `min(${fontSize}px, ${Math.round(120 / Math.max(props.text.length, 4))}cqi)` }} className="px-8 py-6 leading-none" />
    </div>
  )
}
