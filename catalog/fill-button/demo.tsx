'use client'

import { FillButton, type FillButtonProps } from '@/components/ui/fill-button'

export default function FillButtonDemo({ fillColor = '#171717', fillTextColor = '#ffffff', size = 'md', shape = 'rounded', disabled = false }: FillButtonProps & { disabled?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <FillButton fillColor={fillColor} fillTextColor={fillTextColor} size={size} shape={shape} disabled={disabled}>
        Get started
      </FillButton>
      <FillButton fillColor={fillColor} fillTextColor={fillTextColor} size={size} shape={shape} disabled={disabled}>
        Learn more
      </FillButton>
      <FillButton fillColor={fillColor} fillTextColor={fillTextColor} size={size} shape={shape} disabled={disabled}>
        View pricing
      </FillButton>
    </div>
  )
}
