'use client'

import { useEffect, useState } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { cn } from '@/lib/utils'
import { timeline } from '@/lib/wefik/wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'
import { toCharacters } from '@/lib/wefik/wasp-text'

export type OutlineTextProps = Omit<React.SVGProps<SVGSVGElement>, 'children' | 'fill' | 'stroke' | 'ref'> & {
  text: string
  /** Size of the letters in pixels. The drawing shrinks to fit a narrower space. */
  fontSize?: number
  /** Colour of the line. */
  stroke?: string
  /** Colour the letters are filled with at the end, or "none" to leave them open. */
  fill?: string
  strokeWidth?: number
  /** Seconds each letter takes to draw. */
  duration?: number
  /** Seconds between letters. */
  stagger?: number
}

export function OutlineText({ text, fontSize = 120, stroke = 'currentColor', fill = 'currentColor', strokeWidth = 1.5, duration = 1.6, stagger = 0.09, className, style, ...props }: OutlineTextProps) {
  // Longer than the outline of any letter, so one dash covers the whole of it.
  const dash = Math.round(fontSize * 7)
  const letters = toCharacters(text)
  const [width, setWidth] = useState(Math.round(letters.length * fontSize * 0.6))

  const root = useWasp<SVGSVGElement>(
    (svg) => {
      const line = timeline({ autoplay: false }).to('tspan', { strokeDashoffset: [`${dash}px`, '0px'] }, { duration, stagger, ease: 'inOutSine' })
      if (fill !== 'none') line.to('tspan', { fillOpacity: [0, 1] }, { duration: 0.6, stagger: stagger / 2, ease: 'out', at: '>-0.7' })
      onScroll({ trigger: svg, once: true, animation: line })
    },
    [text, dash, duration, stagger, fill],
  )

  // The width of the words is only known once the font has arrived.
  useEffect(() => {
    let live = true
    const measure = () => {
      const length = root.current?.querySelector('text')?.getComputedTextLength?.()
      if (live && length) setWidth(Math.ceil(length))
    }
    if (document.fonts) void document.fonts.ready.then(measure)
    else queueMicrotask(measure)
    return () => {
      live = false
    }
  }, [root, text, fontSize])

  return (
    <svg {...props} ref={root} role="img" aria-label={text} data-slot="outline-text" viewBox={`${-strokeWidth} 0 ${width + strokeWidth * 2} ${Math.round(fontSize * 1.25)}`} className={cn('h-auto max-w-full', className)} style={{ width, ...style }}>
      <text y={fontSize} fontSize={fontSize} stroke={stroke} fill={fill} strokeWidth={strokeWidth} strokeLinejoin="round" strokeDasharray={dash} className="whitespace-pre">
        {letters.map((letter, index) => (
          <tspan key={`${index}${letter}`}>{letter}</tspan>
        ))}
      </text>
    </svg>
  )
}
