'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const styleId = 'wefik-tag-input-style'
const CSS = `
.wefik-tags { display: flex; flex-wrap: wrap; gap: 0.375rem; align-items: center; padding: 0.375rem; border: 1.5px solid #d4d4d8; border-radius: 0.5rem; cursor: text; min-height: 2.75rem; transition: border-color 0.15s; }
.dark .wefik-tags { border-color: #3f3f46; }
.wefik-tags:focus-within { border-color: #111; }
.dark .wefik-tags:focus-within { border-color: #f5f5f5; }
.wefik-tag { display: inline-flex; align-items: center; gap: 0.25rem; padding: 0.125rem 0.5rem; border-radius: 999px; background: #f5f5f5; font-size: 0.8125rem; font-weight: 500; white-space: nowrap; }
.dark .wefik-tag { background: #2a2a2a; }
.wefik-tag button { line-height: 1; color: #737373; hover:color:#111; }
.wefik-tags input { flex: 1; min-width: 6rem; border: none; outline: none; background: transparent; font-size: 0.875rem; color: inherit; padding: 0.125rem 0.25rem; }
@media (prefers-reduced-motion: reduce) { .wefik-tags { transition: none; } }
`

export type TagInputProps = {
  value?: string[]
  onChange?: (tags: string[]) => void
  placeholder?: string
  max?: number
  delimiters?: string[]
  disabled?: boolean
  name?: string
  className?: string
}

export function TagInput({
  value,
  onChange,
  placeholder = 'Add tag…',
  max,
  delimiters = [',', 'Enter'],
  disabled = false,
  name,
  className,
}: TagInputProps) {
  const [internalTags, setInternalTags] = useState<string[]>([])
  const [input, setInput] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const tags = value ?? internalTags

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const el = document.createElement('style'); el.id = styleId; el.textContent = CSS
    document.head.appendChild(el)
  }, [])

  const setTags = (next: string[]) => {
    setInternalTags(next)
    onChange?.(next)
  }

  const addTag = (raw: string) => {
    const t = raw.trim()
    if (!t || tags.includes(t) || (max !== undefined && tags.length >= max)) return
    setTags([...tags, t])
    setInput('')
  }

  const removeTag = (i: number) => setTags(tags.filter((_, idx) => idx !== i))

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (delimiters.includes(e.key) || delimiters.includes(e.key === 'Enter' ? 'Enter' : '')) {
      e.preventDefault()
      addTag(input)
    } else if (e.key === 'Backspace' && !input && tags.length) {
      removeTag(tags.length - 1)
    }
  }

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value
    // Check for delimiter in paste
    for (const d of delimiters.filter((d) => d !== 'Enter')) {
      if (v.endsWith(d)) { addTag(v.slice(0, -1)); return }
    }
    setInput(v)
  }

  return (
    <div
      className={cn('wefik-tags', className)}
      data-slot="tag-input"
      onClick={() => inputRef.current?.focus()}
      role="group"
      aria-label="Tag input"
    >
      {tags.map((tag, i) => (
        <span key={i} className="wefik-tag">
          {tag}
          {!disabled && (
            <button type="button" className="wefik-tag-remove" aria-label={`Remove ${tag}`} onClick={() => removeTag(i)}>
              ×
            </button>
          )}
        </span>
      ))}
      {/* Hidden native inputs for form participation */}
      {name && tags.map((tag, i) => <input key={i} type="hidden" name={`${name}[]`} value={tag} />)}
      {!disabled && (!max || tags.length < max) && (
        <input
          ref={inputRef}
          value={input}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? placeholder : undefined}
          aria-label={placeholder}
          className="wefik-tags-input"
        />
      )}
    </div>
  )
}
