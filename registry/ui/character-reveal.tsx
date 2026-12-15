'use client'

import { useRef, useState, type ElementType } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

// Written without spaces between words, so a line has to break inside the run.
const unspaced = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u
// Letters change shape to join their neighbours, which separate boxes would break.
const joined = /[\p{Script=Arabic}\p{Script=Syriac}\p{Script=Nko}\p{Script=Mongolian}\p{Script=Adlam}]/u

/** The places a line may break, and whether a space belongs before each. */
function toWords(text: string): { word: string; spaced: boolean }[] {
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'word' })
  return text
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((chunk, chunkIndex) => {
      const words: string[] = []
      let opening = ''
      if (unspaced.test(chunk)) {
        for (const { segment, isWordLike } of segmenter.segment(chunk)) {
          // Brackets and quotes stay with what they open; other punctuation with what it follows.
          if (/^[\p{Ps}\p{Pi}]+$/u.test(segment)) opening += segment
          else if (!isWordLike && words.length) words[words.length - 1] += segment
          else {
            words.push(opening + segment)
            opening = ''
          }
        }
        if (opening) words.push(opening)
      } else words.push(chunk)
      return words.map((word, index) => ({ word, spaced: chunkIndex > 0 && index === 0 }))
    })
}

function toUnits(word: string, by: 'character' | 'word'): string[] {
  if (by === 'word' || joined.test(word)) return [word]
  return [...new Intl.Segmenter().segment(word)].map((part) => part.segment)
}

/** Words, each split into the units that animate, so a line never breaks inside a word. */
export function splitText(text: string, by: 'character' | 'word'): string[][] {
  return toWords(text).map(({ word }) => toUnits(word, by))
}

const from = {
  up: 'translate-y-[0.5em] opacity-0',
  down: '-translate-y-[0.5em] opacity-0',
  left: 'translate-x-[0.5em] opacity-0',
  right: '-translate-x-[0.5em] opacity-0',
  none: 'opacity-0',
}

export type CharacterRevealProps = Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
  text: string
  /** Seconds between one unit and the next. */
  stagger?: number
  by?: 'character' | 'word'
  /** Stay revealed after the first time. */
  once?: boolean
  /** How long each letter takes to arrive, in milliseconds. */
  duration?: number
  /** Where letters come from. */
  direction?: keyof typeof from
  as?: ElementType
}

export function CharacterReveal({ text, stagger = 0.03, by = 'character', once = true, duration = 500, direction = 'up', as, className, ...props }: CharacterRevealProps) {
  const Tag = (as ?? 'span') as 'span'
  const element = useRef<HTMLSpanElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(element)
  const [seen, setSeen] = useState(false)
  if (onScreen && !seen) setSeen(true)
  const shown = !motionSafe || onScreen || (once && seen)
  const pieces = toWords(text)
  const words = pieces.map(({ word }) => toUnits(word, by))
  const offsets = words.map((_, index) => words.slice(0, index).reduce((total, word) => total + word.length, 0))

  return (
    <Tag {...props} ref={element} className={cn('inline-block', className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wordIndex) => (
          <span key={wordIndex}>
            {pieces[wordIndex].spaced && ' '}
            <span className="inline-block whitespace-nowrap">
              {word.map((unit, unitIndex) => (
                <span
                  key={unitIndex}
                  data-shown={shown}
                  // The transition exists only in the shown state, so hiding is instant.
                  data-direction={direction}
                  style={{ transitionDuration: `${duration}ms`, transitionDelay: shown ? `${Math.round((offsets[wordIndex] + unitIndex) * stagger * 1000) / 1000}s` : undefined }}
                  className={cn('inline-block', shown ? 'transition-[opacity,translate]' : from[direction])}
                >
                  {unit}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </Tag>
  )
}
