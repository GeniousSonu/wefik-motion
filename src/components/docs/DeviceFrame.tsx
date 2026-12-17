'use client'

import { useCallback, useEffect, useRef } from 'react'

/**
 * The preview in a window of its own, as big as the card it fills, so breakpoints and viewport units behave as on a screen of that width.
 * The card around it is what gets narrower; this just fills it.
 */
export function DeviceFrame({ name, values }: { name: string; values: Record<string, unknown> }) {
  const frame = useRef<HTMLIFrameElement>(null)

  const send = useCallback(() => {
    frame.current?.contentWindow?.postMessage({ type: 'wefik:preview', values }, location.origin)
  }, [values])

  useEffect(() => {
    send()
    // The frame says when it can listen.
    const onMessage = (event: MessageEvent) => {
      if (event.origin === location.origin && event.source === frame.current?.contentWindow && event.data?.type === 'wefik:ready') send()
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [send])

  // The frame is a page of its own, so it hears about a theme change from here: the site's `dark` class is copied across as it changes.
  const syncTheme = useCallback(() => {
    frame.current?.contentDocument?.documentElement?.classList.toggle('dark', document.documentElement.classList.contains('dark'))
  }, [])

  useEffect(() => {
    const observer = new MutationObserver(syncTheme)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [syncTheme])

  return <iframe ref={frame} title="Resized preview" src={`/preview/${name}`} onLoad={syncTheme} className="block h-full w-full bg-code" />
}
