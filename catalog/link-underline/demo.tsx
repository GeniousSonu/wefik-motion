'use client'

import { LinkUnderline, type LinkUnderlineProps } from '@/components/ui/link-underline'

type Props = Pick<LinkUnderlineProps, 'effect' | 'color' | 'color2' | 'thickness' | 'duration'> & { fontSize?: number }

export default function LinkUnderlineDemo({ effect = 'draw', color, color2, thickness = 1.5, duration = 0.35, fontSize = 18 }: Props) {
  return (
    <div className="flex flex-col items-center gap-6" style={{ fontSize }}>
      <p className="text-center leading-relaxed text-neutral-700 dark:text-neutral-300 max-w-sm">
        We help teams ship{' '}
        <LinkUnderline href="#" effect={effect} color={color} color2={color2} thickness={thickness} duration={duration}>
          faster and more confidently
        </LinkUnderline>
        {' '}by giving them the tools to move without fear.
      </p>
      <p className="text-center leading-relaxed text-neutral-700 dark:text-neutral-300 max-w-sm">
        Read the{' '}
        <LinkUnderline href="#" effect={effect} color={color} color2={color2} thickness={thickness} duration={duration}>
          case study
        </LinkUnderline>
        {' '}or browse our{' '}
        <LinkUnderline href="#" effect={effect} color={color} color2={color2} thickness={thickness} duration={duration}>
          documentation
        </LinkUnderline>
        {' '}to get started.
      </p>
    </div>
  )
}
