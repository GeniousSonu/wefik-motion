'use client'

import { LetterButton, type LetterButtonProps } from '@/components/ui/letter-button'

export default function LetterButtonDemo(props: LetterButtonProps) {
  return (
    <div className="grid size-full place-items-center">
      <LetterButton {...props} />
    </div>
  )
}
