'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Background, PreviewTheme } from '@/lib/preview-config'

export const devices = { Phone: { width: 390, height: 720 }, Tablet: { width: 768, height: 720 } }

/**
 * The preview in a window of its own, so breakpoints and viewport units behave as on that device.
 * It is scaled down when the page is narrower than the device.
 */
export function DeviceFrame({ name, device, values, background, theme }: { name: string; device: keyof typeof devices; values: Record<string, unknown>; background: Background; theme: PreviewTheme }) {
  const { width, height } = devices[device]
  const box = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [scale, setScale] = useState(1)

  const send = useCallback(() => {
    frame.current?.contentWindow?.postMessage({ type: 'wefik:preview', values, background, theme }, location.origin)
  }, [values, background, theme])

  useEffect(() => {
    send()
    // The frame says when it can listen.
    const onMessage = (event: MessageEvent) => {
      if (event.origin === location.origin && event.source === frame.current?.contentWindow && event.data?.type === 'wefik:ready') send()
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [send])

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / width)))
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [width])

  return (
    <div ref={box} className="w-full overflow-hidden">
      <div className="mx-auto" style={{ width: width * scale, height: height * scale }}>
        <iframe
          ref={frame}
          title={`${device} preview`}
          src={`/preview/${name}`}
          width={width}
          height={height}
          className="block origin-top-left rounded-lg bg-code ring-1 ring-border"
          style={{ transform: `scale(${scale})` }}
        />
      </div>
    </div>
  )
}
