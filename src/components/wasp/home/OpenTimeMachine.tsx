'use client'

import { useEffect, useRef, useState } from 'react'

/** Opens the Time Machine on the page it stands on. Its file is only fetched when someone asks. */
export function OpenTimeMachine() {
  const close = useRef<(() => void) | null>(null)
  const [busy, setBusy] = useState(false)
  const here = useRef(false)
  useEffect(() => {
    here.current = true
    return () => {
      here.current = false
      close.current?.()
    }
  }, [])
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true)
        const { timeMachine } = await import('@/lib/wefik/wasp-time')
        // Whoever has left meanwhile did not ask for it on the next page.
        if (!here.current) return
        // Opened again after its own Close button, it starts afresh.
        close.current?.()
        close.current = timeMachine()
        setBusy(false)
      }}
      className="inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-4 text-sm font-medium transition-colors hover:border-muted md:min-h-9"
    >
      Open it on this page
    </button>
  )
}
