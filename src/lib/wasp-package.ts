import results from '../../benchmarks/results.json'
import sizes from '../../packages/wasp/sizes.json'

/** Whether `npm install @wefik/wasp` works yet. Turn it on once the first version is out, and the site says so everywhere. */
export const onNpm = false

export const waspSizes = sizes
export const waspResults = results

const copied: Record<string, string> = { animate: 'wasp', timeline: 'wasp', play: 'wasp-presets', initWasp: 'wasp-presets' }

/** The same code for people who copied the files into their project and did not install the package. */
export const forCopiedFiles = (code: string) =>
  code
    .replace(/import \{ (\w+) \} from '@wefik\/wasp'/g, (_, name: string) => `import { ${name} } from '@/lib/wefik/${copied[name] ?? 'wasp'}'`)
    .replace("'@wefik/wasp/react'", "'@/hooks/wefik/use-wasp'")
