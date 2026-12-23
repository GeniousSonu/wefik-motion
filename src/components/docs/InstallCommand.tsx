import { installCommand } from '@/lib/install-command'
import { Command } from './Command'

export function InstallCommand({ name, base }: { name: string; base: string }) {
  return <Command command={installCommand(name, 'npm', base)} label="Copy install command" />
}
