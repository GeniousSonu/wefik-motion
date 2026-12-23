'use client'

import { useState } from 'react'
import { Icon } from '../icons'

/** Copies the page as Markdown. The text is only fetched when it is asked for. */
export function CopyPage({ path }: { path: string }) {
  const [status, setStatus] = useState('')
  const copy = async () => {
    const page = fetch(`${path}.md`).then((response) => (response.ok ? response.blob() : Promise.reject(new Error('missing'))))
    try {
      // Handed over as a promise, because Safari only allows copying at the moment of the press.
      if (typeof ClipboardItem === 'undefined') await navigator.clipboard.writeText(await (await page).text())
      else await navigator.clipboard.write([new ClipboardItem({ 'text/plain': page.then((blob) => new Blob([blob], { type: 'text/plain' })) })])
      setStatus('Copied')
    } catch {
      setStatus('Copy failed')
    }
    setTimeout(() => setStatus(''), 2000)
  }
  return (
    <button type="button" onClick={copy} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-border px-3 text-sm transition-colors hover:bg-raised">
      <Icon name={status === 'Copied' ? 'check' : 'copy'} className="size-3.5" />
      {status || 'Copy page as Markdown'}
      <span role="status" className="sr-only">
        {status}
      </span>
    </button>
  )
}
