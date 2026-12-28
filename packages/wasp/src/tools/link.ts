import { entrances, eases, type EntranceName } from '@/lib/wefik/wasp'
import { presets, type PresetName, type PresetOptions } from '@/lib/wefik/wasp-presets'

/** What the sliders of the Studio go from and to: label, smallest, largest, step and unit. */
export const ranges = { duration: ['Duration', 0.1, 3, 0.05, ' s'], delay: ['Delay', 0, 2, 0.05, ' s'], stagger: ['Stagger', 0, 0.4, 0.01, ' s'], intensity: ['Strength', 0, 2.5, 0.05, '×'] } as const
export const directions = ['up', 'down', 'left', 'right'] as const

export type Chosen = Omit<PresetOptions, 'ease'> & { ease?: string }
export interface StudioStep {
  target: string
  look: EntranceName
  at: number
  duration: number
}
export type Creation = { mode: 'Presets'; preset: PresetName; options: Chosen } | { mode: 'Timeline'; steps: StudioStep[] }

/** The parts of the scene a Studio timeline can move. */
export const studioTargets = ['img', 'h1', 'p', 'button']
const within = (value: number, min: number, max: number) => (Number.isFinite(value) ? Math.min(Math.max(value, min), max) : undefined)
const isEase = (value: string) => value in eases || /^spring\(\d{1,3}, \d{1,3}\)$/.test(value)

/** A creation as the part of an address after the question mark. Only what differs from the design is written. */
export function toQuery(creation: Creation): string {
  if (creation.mode === 'Timeline') return new URLSearchParams({ timeline: creation.steps.map(({ target, look, at, duration }) => [target, look, at, duration].join('~')).join(' ') }).toString()
  const set = Object.entries(creation.options).filter(([, value]) => value !== undefined && value !== '' && value !== false)
  return new URLSearchParams([['preset', creation.preset], ...set.map(([key, value]) => [key, String(value)])]).toString()
}

/** Reads an address back. It may come from anybody, so whatever is not a known name or a number in range is left out. */
export function fromQuery(query: string): Creation | null {
  const given = new URLSearchParams(query)
  const line = given.get('timeline')
  if (line) {
    const steps = line.split(' ').flatMap((part): StudioStep[] => {
      const [target, look, at, duration] = part.split('~')
      const [start, length] = [within(Number(at), 0, 3), within(Number(duration), 0.1, 3)]
      return studioTargets.includes(target) && look in entrances && start !== undefined && length !== undefined ? [{ target, look: look as EntranceName, at: start, duration: length }] : []
    })
    return new Set(steps.map(({ target }) => target)).size === studioTargets.length && steps.length === studioTargets.length ? { mode: 'Timeline', steps } : null
  }
  const preset = given.get('preset')
  if (!preset || !Object.hasOwn(presets, preset)) return null
  const options: Chosen = {}
  for (const [key, [, min, max]] of Object.entries(ranges) as [keyof typeof ranges, (typeof ranges)[keyof typeof ranges]][]) {
    const value = given.has(key) ? within(parseFloat(given.get(key)!), min, max) : undefined
    if (value !== undefined) options[key] = value
  }
  const [direction, ease] = [given.get('direction'), given.get('ease')]
  if (directions.some((each) => each === direction)) options.direction = direction as PresetOptions['direction']
  if (ease && isEase(ease)) options.ease = ease
  if (given.get('replay') === 'true') options.replay = true
  return { mode: 'Presets', preset: preset as PresetName, options }
}
