'use client'

import { forManager, packageManagers } from '@/lib/install-command'
import { CopyButton } from './CopyButton'
import { useChoice } from './use-choice'

/** A terminal command, written with npm and shown for the package manager people use. The choice holds for every command on the site. */
export function Command({ command: npm, label = 'Copy command' }: { command: string; label?: string }) {
  const [manager, setManager] = useChoice('wefik-package-manager', packageManagers)
  const command = forManager(npm, manager)

  return (
    <div className="overflow-hidden rounded-md border border-border bg-code shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b border-border bg-surface px-2">
        <div role="group" aria-label="Package manager" className="flex min-w-0 gap-1">
          {packageManagers.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === manager}
              onClick={() => setManager(option)}
              className="border-b-2 border-transparent px-3 py-2 text-sm text-muted transition-colors hover:text-fg aria-pressed:border-fg aria-pressed:text-fg"
            >
              {option}
            </button>
          ))}
        </div>
        <CopyButton text={command} label={label} />
      </div>
      <code tabIndex={0} className="block overflow-x-auto p-4 font-mono text-sm whitespace-nowrap">
        {command}
      </code>
    </div>
  )
}
