'use client'

import { GravityText, type GravityTextProps } from '@/components/ui/gravity-text'

export default function GravityTextDemo({ fontSize = 60, ...props }: GravityTextProps & { fontSize?: number }) {
  return <GravityText key={JSON.stringify({ ...props, fontSize })} {...props} style={{ fontSize: `min(${fontSize}px, 11cqi)` }} className="h-full pt-16 leading-[1.05] text-neutral-950 dark:text-white" />
}
