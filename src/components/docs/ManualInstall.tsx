'use client'

import { useEffect, useRef, useState } from 'react'
import { useNearOnce } from '@/hooks/wefik/use-on-screen'
import { CodeView, type Version } from './CodeView'

export interface SourceFile {
  title: string
  ts: Version
  js?: Version
}

/** The files to copy by hand. They are fetched the first time this tab is opened, so readers who use the command never download them. */
export function ManualInstall({ name }: { name: string }) {
  const root = useRef<HTMLDivElement>(null)
  // A hidden tab is never on screen, so this turns true when it is opened.
  const opened = useNearOnce(root)
  const [files, setFiles] = useState<SourceFile[] | 'failed' | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!opened) return
    const abort = new AbortController()
    fetch(`/source/${name}`, { signal: abort.signal })
      .then((response) => (response.ok ? (response.json() as Promise<SourceFile[]>) : Promise.reject(new Error(String(response.status)))))
      .then(setFiles)
      .catch(() => !abort.signal.aborted && setFiles('failed'))
    return () => abort.abort()
  }, [opened, name, attempt])

  return (
    <div ref={root} className="min-h-24 space-y-4" aria-busy={files === null}>
      {files === null && <p className="text-sm text-muted">Loading the files…</p>}
      {files === 'failed' && (
        <p className="text-sm text-muted">
          The files did not load.{' '}
          <button
            type="button"
            onClick={() => {
              setFiles(null)
              setAttempt((current) => current + 1)
            }}
            className="font-medium text-fg underline underline-offset-4"
          >
            Try again
          </button>
        </p>
      )}
      {Array.isArray(files) && files.map((file) => <CodeView key={file.title} {...file} />)}
    </div>
  )
}
