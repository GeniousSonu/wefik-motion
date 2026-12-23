/** WASP text: splits words and letters into elements that can be animated, and puts the text back afterwards. */
import { animate, onRevert, toTargets, type Playable, type Target, type TweenOptions } from '@/lib/wefik/wasp'

export interface SplitText {
  /** Filled when `chars` is asked for. */
  chars: HTMLElement[]
  /** Always filled. */
  words: HTMLElement[]
  /** Filled when `lines` is asked for. Lines depend on the width, so split again after a resize. */
  lines: HTMLElement[]
  /** Puts the text back as it was. */
  revert: () => void
}

/** Letters as people see them: an accented letter, a joined emoji or a Bangla cluster stays whole. */
export function toCharacters(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map((part) => part.segment)
  return Array.from(text)
}

const piece = (kind: string, text = '') => {
  const span = document.createElement('span')
  // Not data-wasp: that names a preset, and initWasp would look for one called "word".
  span.dataset.waspPart = kind
  span.style.display = 'inline-block'
  span.textContent = text
  return span
}

/**
 * Wraps the words, letters or lines of plain text. Screen readers are given the sentence whole, not letter by letter.
 * `mask` puts each line, or word, in a box that hides what is outside it, for text that rises out of nowhere.
 */
export function splitText(target: Target, { chars = false, lines = false, mask = false }: { chars?: boolean; lines?: boolean; mask?: boolean } = {}): SplitText {
  const out: SplitText = { chars: [], words: [], lines: [], revert: () => {} }
  const undo: (() => void)[] = []

  for (const element of toTargets(target) as HTMLElement[]) {
    const own = [...element.childNodes]
    const text = (element.textContent ?? '').replace(/\s+/g, ' ').trim()
    const spoken = document.createElement('span')
    spoken.textContent = text
    spoken.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap'
    const drawn = document.createElement('span')
    drawn.setAttribute('aria-hidden', 'true')
    const words = text.split(' ').map((word) => {
      // Joined scripts lose their shape when letters are pulled apart, so their words stay whole.
      const whole = !chars || /[\u0600-\u06ff\u0900-\u0dff]/.test(word)
      const box = piece('word', whole ? word : '')
      if (!whole) {
        for (const letter of toCharacters(word)) {
          const span = piece('char', letter)
          box.append(span)
          out.chars.push(span)
        }
      } else if (chars) out.chars.push(box)
      box.style.whiteSpace = 'nowrap'
      return box
    })
    words.forEach((word, index) => drawn.append(...(index ? [' ', word] : [word])))
    element.replaceChildren(spoken, drawn)
    out.words.push(...words)

    if (lines) {
      // Read every position first, then move the words into their lines.
      const rows: HTMLElement[][] = []
      let top = Number.NEGATIVE_INFINITY
      for (const word of words) {
        if (Math.abs(word.offsetTop - top) > 2) {
          rows.push([])
          top = word.offsetTop
        }
        rows[rows.length - 1].push(word)
      }
      drawn.replaceChildren(
        ...rows.map((row) => {
          const line = piece('line')
          line.style.display = 'block'
          row.forEach((word, index) => line.append(...(index ? [' ', word] : [word])))
          out.lines.push(line)
          return line
        }),
      )
    }
    if (mask) {
      for (const part of lines ? [...drawn.children] : words) {
        const box = piece('mask')
        box.style.display = lines ? 'block' : 'inline-block'
        // Room for tails and accents, taken back again so the text does not move.
        box.style.cssText += ';overflow:clip;padding-block:0.15em;margin-block:-0.15em;vertical-align:bottom'
        part.replaceWith(box)
        box.append(part)
      }
    }
    // The very same nodes go back, with whatever listens to them.
    undo.push(() => element.replaceChildren(...own))
  }

  out.revert = () => undo.splice(0).forEach((each) => each())
  onRevert(out.revert)
  return out
}

const plain = (element: HTMLElement) => (element.textContent ?? '').replace(/\s+/g, ' ').trim()

/** Runs `show` with a number from 0 to 1 over the text of each target. Assistive technology keeps the sentence throughout. */
function overText(target: Target, options: TweenOptions, show: (letters: string[], progress: number) => string): Playable {
  const items = (toTargets(target) as HTMLElement[]).map((element) => {
    const own = [...element.childNodes]
    const text = plain(element)
    const spoken = document.createElement('span')
    spoken.textContent = text
    spoken.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap'
    const drawn = document.createElement('span')
    drawn.setAttribute('aria-hidden', 'true')
    element.replaceChildren(spoken, drawn)
    return { element, own, drawn, letters: toCharacters(text) }
  })
  const state = { at: 0 }
  const paint = () => items.forEach(({ drawn, letters }) => (drawn.textContent = show(letters, state.at)))
  onRevert(() => items.forEach(({ element, own }) => element.replaceChildren(...own)))
  paint()
  return animate(state, { at: [0, 1] }, {
    ease: 'linear',
    ...options,
    onUpdate: (progress) => {
      paint()
      options.onUpdate?.(progress)
    },
    onComplete: () => {
      items.forEach(({ element, own }) => element.replaceChildren(...own))
      options.onComplete?.()
    },
  })
}

/** Letters shuffle and settle from left to right. */
export function scramble(target: Target, { characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', ...options }: TweenOptions & { characters?: string } = {}): Playable {
  let turn = 0
  return overText(target, { duration: 1.2, ...options }, (letters, progress) => {
    turn++
    const settled = Math.floor(progress * letters.length)
    // A new letter only every third frame: any faster is a flicker and not a letter.
    return letters.map((letter, index) => (index < settled || letter === ' ' ? letter : characters[(index * 7 + Math.floor(turn / 3) * 13) % characters.length])).join('')
  })
}

/** Types the text out. `pace` is letters a second, unless a duration is given. */
export function typewrite(target: Target, { pace = 24, ...options }: TweenOptions & { pace?: number } = {}): Playable {
  const longest = Math.max(1, ...(toTargets(target) as HTMLElement[]).map((element) => toCharacters(plain(element)).length))
  return overText(target, { duration: longest / pace, ...options }, (letters, progress) => letters.slice(0, Math.round(progress * letters.length)).join(''))
}
