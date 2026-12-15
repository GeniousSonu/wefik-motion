export const packageManagers = ['npm', 'pnpm', 'yarn', 'bun'] as const
export type PackageManager = (typeof packageManagers)[number]

const runners: Record<PackageManager, string> = {
  npm: 'npx',
  pnpm: 'pnpm dlx',
  yarn: 'yarn dlx',
  bun: 'bunx --bun',
}

export function installCommand(name: string, manager: PackageManager, base: string): string {
  return `${runners[manager]} shadcn@latest add ${base}/r/${name}.json`
}
