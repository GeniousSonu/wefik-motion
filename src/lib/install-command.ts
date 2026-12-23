export const packageManagers = ['npm', 'pnpm', 'yarn', 'bun'] as const
export type PackageManager = (typeof packageManagers)[number]

const runners: Record<PackageManager, string> = {
  npm: 'npx',
  pnpm: 'pnpm dlx',
  yarn: 'yarn dlx',
  bun: 'bunx --bun',
}

/** The same terminal command for another package manager. Commands that belong to none of them come back as they are. */
export function forManager(command: string, manager: PackageManager): string {
  if (manager === 'npm') return command
  const add = manager === 'yarn' ? 'yarn add' : `${manager} add`
  return command
    .replace(/^npx /, `${runners[manager]} `)
    .replace(/^npm create (\S+?)(@\S+)? (\S+) -- /, (_, what: string, version = '', name: string) => `${manager} create ${what}${manager === 'yarn' ? '' : version} ${name} `)
    .replace(/^npm install -D /, `${add} -D `)
    .replace(/^npm install (?=\S)/, `${add} `)
    .replace(/^npm install$/, `${manager} install`)
    .replace(/^npm run /, manager === 'bun' ? 'bun run ' : `${manager} `)
}

export function installCommand(name: string, manager: PackageManager, base: string): string {
  return forManager(`npx shadcn@latest add ${base}/r/${name}.json`, manager)
}
