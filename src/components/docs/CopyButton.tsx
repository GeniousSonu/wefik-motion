'use client'

import { useRef, useState } from 'react'
import { Icon, type IconName } from './icons'
import { Tooltip, type TooltipSide } from './Tooltip'

type Props = {
  /** What to copy. A function is read at the moment of the press, for values only the browser knows. */
  text: string | (() => string)
  label: string
  /** The tooltip before anything is pressed. */
  hint?: string
  icon?: IconName
  side?: TooltipSide
  className?: string
  onCopy?: () => void
  onFail?: (text: string) => void
}

/** Every copy in the docs goes through here, so they all answer the same way: a tick and a "Copied" bubble. */
export function CopyButton({ text, label, hint = 'Copy', icon = 'copy', side = 'left', className = 'size-7', onCopy, onFail }: Props) {
  const [status, setStatus] = useState('')
  // A page can have hundreds of these. The part that is read aloud is only there once someone reaches for one.
  const [near, setNear] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const copy = async () => {
    const value = typeof text === 'function' ? text() : text
    // A second press starts the two seconds again.
    clearTimeout(timer.current)
    try {
      await navigator.clipboard.writeText(value)
      setStatus('Copied')
      onCopy?.()
    } catch {
      setStatus('Copy failed')
      onFail?.(value)
    }
    timer.current = setTimeout(() => setStatus(''), 2000)
  }

  return (
    <span className="inline-flex shrink-0" onPointerEnter={() => setNear(true)} onFocus={() => setNear(true)}>
      {near && (
        <span role="status" className="sr-only">
          {status}
        </span>
      )}
      <Tooltip label={status || hint} side={side} open={status !== ''}>
        <button type="button" onClick={copy} aria-label={label} className={`grid cursor-pointer place-items-center rounded-md text-muted transition-colors hover:bg-raised hover:text-fg ${className}`}>
          <Icon name={status === 'Copied' ? 'check' : icon} className={icon === 'copy' ? 'size-3.5' : 'size-4'} />
        </button>
      </Tooltip>
    </span>
  )
}
