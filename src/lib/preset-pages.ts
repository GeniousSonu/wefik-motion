import { presets, type Preset, type PresetGroup, type PresetName } from '@/lib/wefik/wasp-presets'

const kinds: Record<PresetGroup, string> = { Entrance: 'entrance animation', Interactive: 'interaction', Text: 'text animation', Scroll: 'scroll animation', Image: 'image animation', SVG: 'SVG animation' }
/** What people type when they look for it and do not know our name for it. */
const words: Record<PresetGroup, string[]> = { Entrance: ['reveal', 'animate in', 'on scroll into view'], Interactive: ['hover effect', 'micro-interaction'], Text: ['heading animation', 'text effect'], Scroll: ['scroll effect', 'scrolltrigger'], Image: ['image reveal', 'photo'], SVG: ['icon', 'line drawing'] }

/** The page of one preset, as search engines, the site search and the sitemap see it. */
export function presetPage(name: PresetName) {
  const { title, group, text }: Preset = presets[name]
  return {
    href: `/wasp/presets/${name}`,
    title,
    heading: `${title}: ${kinds[group]} for HTML and React`,
    description: `${text} Try the ${title} ${kinds[group]} live, change its settings and copy the code for HTML, JavaScript or React.`,
    tags: [kinds[group], ...words[group]],
  }
}
export const presetPages = (Object.keys(presets) as PresetName[]).map((name) => ({ name, ...presetPage(name) }))
