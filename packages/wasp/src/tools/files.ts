/** Which copied file each name of the main entry lives in. Everything not listed is in the core file. */
const homes: Record<string, string> = {
  ...Object.fromEntries(['onScroll', 'inView', 'smoothScroll', 'refresh'].map((name) => [name, 'wasp-scroll'])),
  ...Object.fromEntries(['motion', 'durations'].map((name) => [name, 'wasp-motion'])),
  ...Object.fromEntries(['presets', 'play', 'initWasp', 'presetNamed'].map((name) => [name, 'wasp-presets'])),
}
// In backticks, because the build turns quoted paths like these into the package's own.
const folder = `@/lib/wefik/`
const hook = `@/hooks/wefik/use-wasp`
const flowHook = `@/hooks/wefik/use-flow`

/** The same code for people who copied the engine's files into their project and did not install the package. */
export const toCopied = (code: string): string =>
  code
    .replace(/^([ \t]*)import \{ ([^}]+) \} from '@wefik\/wasp'/gm, (_, indent: string, list: string) => {
      const names = new Map<string, string[]>()
      for (const name of list.split(',').map((each) => each.trim()).filter(Boolean)) {
        const file = homes[name.split(' ')[0]] ?? 'wasp'
        names.set(file, [...(names.get(file) ?? []), name])
      }
      return [...names].map(([file, each]) => `${indent}import { ${each.join(', ')} } from '${folder}${file}'`).join('\n')
    })
    .replace(/^([ \t]*)import \{ ([^}]*\buseFlow\b[^}]*) \} from '@wefik\/wasp\/react'/gm, (_, indent: string, list: string) => {
      const rest = list.split(',').map((each) => each.trim()).filter((each) => each && each !== 'useFlow')
      return [...(rest.length ? [`${indent}import { ${rest.join(', ')} } from '${hook}'`] : []), `${indent}import { useFlow } from '${flowHook}'`].join('\n')
    })
    .replace(/@wefik\/wasp\/react/g, hook)
    .replace(/@wefik\/wasp\/(\w+)/g, `${folder}wasp-$1`)
    .replace(/@wefik\/wasp(?![\w-])/g, `${folder}wasp`)

/** And back, so that code using the copied files can be checked by the same rules. */
export const fromCopied = (code: string): string => code.replaceAll(hook, '@wefik/wasp/react').replaceAll(flowHook, '@wefik/wasp/react').replace(/@\/lib\/wefik\/wasp-(\w+)/g, '@wefik/wasp/$1').replace(/@\/lib\/wefik\/wasp(?![\w-])/g, '@wefik/wasp')
