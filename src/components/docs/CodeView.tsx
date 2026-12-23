'use client'

import { Fragment } from 'react'
import { jsFileName } from '@/lib/js-file-name'
import { CopyButton } from './CopyButton'
import { useChoice } from './use-choice'

export type Version = { code: string; html: string }
const languages = ['ts', 'js'] as const

/** One code block that can be read as TypeScript or JavaScript. The choice follows you to every other block. */
export function CodeView({ title, ts, js }: { title: string; ts: Version; js?: Version }) {
  const [stored, write] = useChoice('wefik-language', languages)
  const language = js ? stored : 'ts'
  const shown = language === 'js' && js ? js : ts
  const name = language === 'js' && js ? jsFileName(title) : title

  return (
    <figure className="overflow-hidden rounded-md border border-border bg-code shadow-sm">
      <figcaption className="flex items-center justify-between gap-3 border-b border-border bg-surface py-1.5 pr-2 pl-4">
        <span className="flex min-w-0 items-center gap-2 font-mono text-xs text-muted">
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent" />
          <span className="min-w-0 [overflow-wrap:anywhere]">
            {name.split('/').map((part, index) => (
              <Fragment key={index}>
                {index > 0 && '/'}
                {/* A long path breaks after a slash. */}
                {index > 0 && <wbr />}
                {part}
              </Fragment>
            ))}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {js && (
            <span role="group" aria-label="Language" className="inline-flex gap-0.5 rounded-md bg-raised p-0.5 font-mono text-xs">
              {languages.map((option) => (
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
