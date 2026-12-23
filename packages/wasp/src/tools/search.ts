import { presets } from '@/lib/wefik/wasp-presets'
import { api, guides } from './reference'

export const presetList = Object.entries(presets).map(([name, { title, group, text, on, defaults, uses, ...rest }]) => ({ name, title, group, text, on, needs: 'needs' in rest ? (rest.needs as string) : undefined, uses, defaults: Object.fromEntries(Object.entries(defaults).filter(([, value]) => typeof value !== 'function')) }))

export interface Hit {
  kind: 'function' | 'preset' | 'guide'
  title: string
  text: string
  from?: string
  example?: string
}

/** Finds functions, presets and guides by what they do. Every word counts; the best fits come first. */
export function search(query: string, limit = 8): Hit[] {
  const words = query.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((word) => word.length > 1)
  const all: Hit[] = [
    ...api.map((entry) => ({ kind: 'function' as const, title: entry.name, text: entry.text, from: entry.from, example: entry.example })),
    ...presetList.map((preset) => ({ kind: 'preset' as const, title: `${preset.title} (${preset.name})`, text: `${preset.text} ${preset.group}.${preset.needs ? ` Needs: ${preset.needs}` : ''}` })),
    ...guides.map((guide) => ({ kind: 'guide' as const, ...guide })),
  ]
  // "scrolling" should find "scroll": words are compared by their first letters, within reason.
  const stem = (word: string) => (word.length > 5 ? word.replace(/(ing|ed|s)$/, '') : word)
  return all
    .map((hit) => {
      const [title, text] = [hit.title.toLowerCase(), hit.text.toLowerCase()]
      return { hit, score: words.reduce((sum, word) => sum + (title.includes(stem(word)) ? 3 : 0) + (text.includes(stem(word)) ? 1 : 0), 0) }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ hit }) => hit)
}
