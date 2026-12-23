'use client'

import { SplitMenuButton, type SplitMenuButtonProps } from '@/components/ui/split-menu-button'

type Props = Partial<Pick<SplitMenuButtonProps, 'size' | 'disabled'>>

export default function SplitMenuButtonDemo({ size = 'md', disabled = false }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <SplitMenuButton
        size={size}
        disabled={disabled}
        onClick={() => {}}
        options={[
          { label: 'Save as draft', onClick: () => {} },
          { label: 'Schedule for later', onClick: () => {} },
          { label: 'Publish immediately', onClick: () => {} },
        ]}
      >
        Save changes
      </SplitMenuButton>
    </div>
  )
}
