import { presets, presetNamed, type PresetName, type PresetOptions } from '@/lib/wefik/wasp-presets'

export const frameworks = ['html', 'js', 'react', 'next', 'vue', 'svelte', 'astro'] as const
export type Framework = (typeof frameworks)[number]

export interface GenerateInput {
  preset: PresetName | (string & {})
  framework?: Framework
  selector?: string
  options?: Omit<PresetOptions, 'ease'> & { ease?: string }
}

const quote = (value: unknown) => (typeof value === 'string' ? `'${value.replace(/'/g, "\\'")}'` : String(value))
const objectOf = (entries: [string, unknown][]) => (entries.length ? `{ ${entries.map(([key, value]) => `${key}: ${quote(value)}`).join(', ')} }` : '')

/** Ready-to-paste code for one preset in one framework. */
export function generate({ preset, framework = 'html', selector = '.your-element', options = {} }: GenerateInput): { code: string; file: string; notes: string[] } {
  const found = presetNamed(preset)
  if (!found) throw new Error(`There is no preset called "${preset}". The presets are: ${Object.keys(presets).join(', ')}.`)
  const name = (Object.entries(presets) as [PresetName, unknown][]).find(([, value]) => value === found)![0]
  const set = Object.entries(options).filter(([, value]) => value !== undefined && value !== '') as [string, unknown][]
  const values = objectOf(set)
  const attributes = [`data-wasp="${name}"`, ...set.map(([key, value]) => (value === true ? `data-wasp-${key}` : `data-wasp-${key}="${String(value).replace(/"/g, '&quot;')}"`))].join(' ')
  const inline = values ? `{ preset: '${name}', ${values.slice(2)}` : `'${name}'`
  const notes = [found.text, ...(found.needs ? [`It needs: ${found.needs}`] : []), 'Reduced motion is followed without extra code.']
  const start = "import { initWasp } from '@wefik/wasp'\n\ninitWasp()"
  const react = `import { play } from '@wefik/wasp'\nimport { useWasp } from '@wefik/wasp/react'\n\nexport function Example() {\n  const root = useWasp((element) => {\n    const effect = play(element, '${name}'${values ? `, ${values}` : ''})\n    return effect.revert\n  })\n\n  return <div ref={root}>Your content</div>\n}`

  const outputs: Record<Framework, { code: string; file: string }> = {
    html: { file: 'index.html', code: `<div ${attributes}>Your content</div>\n\n<script type="module">\n  ${start.replace(/\n(?=.)/g, '\n  ')}\n</script>` },
    js: { file: 'main.js', code: `import { play } from '@wefik/wasp'\n\nconst effect = play(${quote(selector)}, '${name}'${values ? `, ${values}` : ''})\n\n// effect.revert() stops it and puts everything back.` },
    react: { file: 'Example.jsx', code: react },
    next: { file: 'example.tsx', code: `'use client'\n\n${react}` },
    vue: { file: 'Example.vue', code: `<script setup>\nimport { vWasp } from '@wefik/wasp/vue'\n</script>\n\n<template>\n  <div v-wasp="${inline}">Your content</div>\n</template>` },
    svelte: { file: 'Example.svelte', code: `<script>\n  import { wasp } from '@wefik/wasp/svelte'\n</script>\n\n<div use:wasp={${inline}}>Your content</div>` },
    astro: { file: 'Example.astro', code: `<div ${attributes}>Your content</div>\n\n<script>\n  ${start.replace(/\n(?=.)/g, '\n  ')}\n</script>` },
  }
  return { ...outputs[framework], notes }
}
