'use client'

import { useSyncExternalStore } from 'react'
import { jsFileName } from '@/lib/js-file-name'
import { CopyButton } from './CopyButton'

export type Version = { code: string; html: string }
type Language = 'ts' | 'js'

const key = 'wefik-language'
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}
const read = (): Language => {
  try {
    return localStorage.getItem(key) === 'js' ? 'js' : 'ts'
  } catch {
    return 'ts'
  }
}
function write(language: Language) {
  try {
    localStorage.setItem(key, language)
  } catch {
    // Without storage the choice still applies to this page.
  }
  listeners.forEach((listener) => listener())
}

/** One code block that can be read as TypeScript or JavaScript. The choice follows you to every other block. */
export function CodeView({ title, ts, js }: { title: string; ts: Version; js?: Version }) {
  // The server cannot know the saved choice, so it always sends TypeScript.
  const stored = useSyncExternalStore(subscribe, read, () => 'ts' as Language)
  const language = js ? stored : 'ts'
  const shown = language === 'js' && js ? js : ts
  const name = language === 'js' && js ? jsFileName(title) : title

  return (
    <figure className="overflow-hidden rounded-md border border-border bg-code shadow-sm">
      <figcaption className="flex items-center justify-between gap-4 border-b border-border bg-surface py-1.5 pr-2 pl-4">
        <span className="flex min-w-0 items-center gap-2 font-mono text-xs text-muted">
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent" />
          <span className="truncate">{name}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {js && (
            <span role="group" aria-label="Language" className="inline-flex gap-0.5 rounded-md bg-raised p-0.5 font-mono text-xs">
              {(['ts', 'js'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={option === language}
                  onClick={() => write(option)}
                  className="grid h-8 min-w-9 place-items-center rounded px-2 text-muted transition-colors hover:text-fg aria-pressed:bg-bg aria-pressed:text-fg aria-pressed:shadow-sm"
                >
                  {option.toUpperCase()}
                </button>
              ))}
            </span>
          )}
          <CopyButton text={shown.code} label={`Copy ${name}`} />
        </span>
      </figcaption>
      <div className="max-h-96 overflow-auto text-sm leading-6 [&_pre]:overflow-x-auto [&_pre]:p-4" dangerouslySetInnerHTML={{ __html: shown.html }} />
    </figure>
  )
}
