'use client'

import { useState } from 'react'
import { Icon } from './icons'
import { Tooltip } from './Tooltip'

export function CopyButton({ text, label, onCopy }: { text: string; label: string; onCopy?: () => void }) {
  const [status, setStatus] = useState('')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Copied')
      onCopy?.()
    } catch {
      setStatus('Copy failed')
    }
    setTimeout(() => setStatus(''), 2000)
  }

  return (
    <span className="inline-flex shrink-0 items-center gap-2">
      <span role="status" className="text-xs text-muted">
        {status}
      </span>
      <Tooltip label="Copy" side="left">
        <button type="button" onClick={copy} aria-label={label} className="grid size-7 place-items-center rounded-md text-muted transition-colors hover:bg-raised hover:text-fg">
          <Icon name={status === 'Copied' ? 'check' : 'copy'} className="size-3.5" />
        </button>
      </Tooltip>
    </span>
  )
}
