'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const styleId = 'wefik-upload-zone-style'
const CSS = `
.wefik-uz { border: 2px dashed #d4d4d8; border-radius: 0.75rem; padding: 2rem 1rem; display: flex; flex-direction: column; align-items: center; gap: 0.75rem; cursor: pointer; transition: border-color 0.2s, background-color 0.2s; outline: none; }
.wefik-uz:hover, .wefik-uz:focus-visible { border-color: #111; background: #f9f9f9; }
.dark .wefik-uz { border-color: #3f3f46; }
.dark .wefik-uz:hover, .dark .wefik-uz:focus-visible { border-color: #f5f5f5; background: #1a1a1a; }
.wefik-uz[data-over="true"] { border-color: #111; background: #f5f5f5; }
.dark .wefik-uz[data-over="true"] { border-color: #f5f5f5; background: #1a1a1a; }
.wefik-uz[data-disabled="true"] { opacity: 0.5; cursor: not-allowed; }
.wefik-uz-icon { color: #a3a3a3; }
.dark .wefik-uz-icon { color: #71717a; }
.wefik-file-row { display: flex; align-items: center; gap: 0.75rem; padding: 0.5rem 0.75rem; border-radius: 0.5rem; background: #f5f5f5; }
.dark .wefik-file-row { background: #1f1f1f; }
.wefik-file-name { font-size: 0.875rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; flex: 1; }
.wefik-file-size { font-size: 0.75rem; color: #737373; white-space: nowrap; }
.dark .wefik-file-size { color: #a3a3a3; }
.wefik-progress-track { flex: 1; height: 4px; border-radius: 2px; background: #e5e7eb; overflow: hidden; }
.dark .wefik-progress-track { background: #3f3f46; }
.wefik-progress-bar { height: 100%; background: #111; border-radius: 2px; transition: width 0.3s; }
.dark .wefik-progress-bar { background: #f5f5f5; }
.wefik-progress-bar[data-error="true"] { background: #ef4444; }
@media (prefers-reduced-motion: reduce) { .wefik-uz, .wefik-progress-bar { transition: none; } }
`

function fmt(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export interface FileEntry {
  id: string
  file: File
  /** 0–100 */
  progress: number
  error?: string
}

export type UploadZoneProps = {
  /** Called with the files that were picked or dropped, each with an id. Pass that id to setProgress as the upload goes on, from 0 to 100, with a text if it failed. */
  onFiles: (files: Pick<FileEntry, 'id' | 'file'>[], setProgress: (id: string, pct: number, error?: string) => void) => void
  accept?: string
  multiple?: boolean
  /** Largest file in bytes. Larger ones are listed with a note and not passed on. */
  maxSize?: number
  disabled?: boolean
  label?: string
  hint?: string
  className?: string
}

export function UploadZone({
  onFiles,
  accept,
  multiple = true,
  maxSize,
  disabled = false,
  label = 'Drop files here or click to browse',
  hint,
  className,
}: UploadZoneProps) {
  const [over, setOver] = useState(false)
  const [files, setFiles] = useState<FileEntry[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const count = useRef(0)

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const el = document.createElement('style'); el.id = styleId; el.textContent = CSS
    document.head.appendChild(el)
  }, [])

  const setProgress = useCallback((id: string, pct: number, error?: string) => {
    setFiles((prev) => prev.map((f) => f.id === id ? { ...f, progress: pct, error } : f))
  }, [])

  const handleFiles = useCallback((incoming: FileList | File[]) => {
    if (disabled) return
    const arr = Array.from(incoming)
    const entries: FileEntry[] = arr.map((file) => ({
      id: `file-${++count.current}`,
      file,
      progress: 0,
      error: maxSize && file.size > maxSize ? `Over ${fmt(maxSize)}` : undefined,
    }))
    setFiles((prev) => (multiple ? [...prev, ...entries] : entries))
    const accepted = entries.filter((entry) => !entry.error)
    if (accepted.length) onFiles(accepted, setProgress)
  }, [disabled, maxSize, multiple, onFiles, setProgress])

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setOver(false)
    handleFiles(e.dataTransfer.files)
  }

  const removeFile = (id: string) => setFiles((prev) => prev.filter((f) => f.id !== id))

  return (
    <div className={cn('w-full', className)}>
      <button
        type="button"
        disabled={disabled}
        data-over={over || undefined}
        data-disabled={disabled || undefined}
        className="wefik-uz w-full"
        data-slot="upload-zone"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setOver(true) }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
      >
        <svg className="wefik-uz-icon" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        <span className="text-sm font-medium text-neutral-700 dark:text-neutral-200 text-center">{label}</span>
        {hint && <span className="text-xs text-neutral-600 dark:text-neutral-400 text-center">{hint}</span>}
      </button>
        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => { if (e.target.files) { handleFiles(e.target.files); e.target.value = '' } }}
          aria-hidden="true"
          tabIndex={-1}
        />

      {files.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2" aria-label="Uploaded files">
          {files.map((entry) => (
            <li key={entry.id} className="wefik-file-row">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none text-neutral-600 dark:text-neutral-400">
                <path d="M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9z" /><polyline points="13 2 13 9 20 9" />
              </svg>
              <span className="wefik-file-name">{entry.file.name}</span>
              <span className="wefik-file-size">{fmt(entry.file.size)}</span>
              {entry.progress < 100 && !entry.error && (
                <div className="wefik-progress-track w-20 flex-none" role="progressbar" aria-valuenow={entry.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`${entry.file.name} progress`}>
                  <div className="wefik-progress-bar" style={{ width: `${entry.progress}%` }} />
                </div>
              )}
              {entry.error && <span className="text-xs text-red-700 dark:text-red-400 flex-none">{entry.error}</span>}
              {entry.progress === 100 && !entry.error && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-label="Done" className="flex-none">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
              <button
                type="button"
                className="ml-auto flex-none text-neutral-600 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 leading-none"
                aria-label={`Remove ${entry.file.name}`}
                onClick={() => removeFile(entry.id)}
              >×</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
