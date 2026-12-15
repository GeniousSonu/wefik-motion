'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { Control } from '@/catalog/types'
import { controlRow } from './control-row'
import { Icon } from './icons'

/** A row that opens a list of our own in place of the browser's menu, which cannot be themed. */
export function SelectRow({ control, value, onChange }: { control: Extract<Control, { type: 'select' }>; value: string; onChange: (value: string) => void }) {
  const id = useId()
  const wrap = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const { options } = control

  const show = () => {
    setActive(Math.max(0, options.indexOf(value)))
    setOpen(true)
  }
  const close = () => {
    setOpen(false)
    button.current?.focus()
  }
  const choose = (option: string) => {
    onChange(option)
    close()
  }

  useEffect(() => {
    if (!open) return
    list.current?.focus()
    // The list opens inside the panel, so a press anywhere else is the way out.
    const away = (event: PointerEvent) => {
      if (!wrap.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [open])

  const move = (event: React.KeyboardEvent) => {
    const jump: Record<string, number> = { ArrowDown: Math.min(active + 1, options.length - 1), ArrowUp: Math.max(active - 1, 0), Home: 0, End: options.length - 1 }
    if (event.key in jump) {
      event.preventDefault()
      setActive(jump[event.key])
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      choose(options[active])
    } else if (event.key === 'Escape') {
      event.preventDefault()
      close()
    } else if (event.key === 'Tab') setOpen(false)
  }

  return (
    <div ref={wrap} className="space-y-2">
      <button
        ref={button}
        type="button"
        data-control
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(event) => {
          if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
            event.preventDefault()
            show()
          }
        }}
        className={`${controlRow} w-full cursor-pointer`}
      >
        <span>{control.label}</span>
        <span className="flex items-center gap-2">
          <span className="font-medium">{value}</span>
          <Icon name="chevron" className={`size-4 shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>
      {open && (
        <ul
          ref={list}
          id={id}
          role="listbox"
          tabIndex={-1}
          aria-label={control.label}
          aria-activedescendant={`${id}-${active}`}
          onKeyDown={move}
          className="space-y-0.5 rounded-lg bg-raised p-1 focus-visible:outline-none!"
        >
          {options.map((option, index) => (
            <li
              key={option}
              id={`${id}-${index}`}
              role="option"
              aria-selected={option === value}
              onClick={() => choose(option)}
              onPointerMove={() => setActive(index)}
              className={`flex h-9 cursor-pointer items-center justify-between rounded-md px-2.5 text-sm transition-colors ${index === active ? 'bg-fg/10' : ''} ${option === value ? 'font-medium' : 'text-muted'}`}
            >
              {option}
              {option === value && <Icon name="check" className="size-4 shrink-0 text-accent" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
