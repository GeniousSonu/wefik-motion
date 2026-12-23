'use client'

import { useDeferredValue, useSyncExternalStore } from 'react'
import { pageOf } from './samples'

const onTheme = (listener: () => void) => {
  const watcher = new MutationObserver(listener)
  watcher.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => watcher.disconnect()
}
/** The frame can only be made in the browser: it needs the theme and the address of this site. */
const useDark = () => useSyncExternalStore(onTheme, () => document.documentElement.classList.contains('dark'), () => null)

type Screen = 'Desktop' | 'Phone'
export interface FrameSettings {
  screen: Screen
  always: boolean
  inspector: boolean
}

/** The preview: a page of its own that cannot reach this one, so anything may be written in the editor. */
export function Frame({ body, script, scrolls, settings, run, onReady, className = 'h-[26rem] rounded-xl sm:h-[32rem]' }: { className?: string; body: string; script?: string; scrolls?: boolean; settings: FrameSettings; run: number; onReady?: (frame: HTMLIFrameElement | null) => void }) {
  const dark = useDark()
  const page = useDeferredValue(dark === null ? null : pageOf({ body, script, scrolls, dark, origin: location.origin, always: settings.always, inspector: settings.inspector }))
  return (
    <div className={`grid place-items-center overflow-hidden border border-border bg-code ${className}`}>
      {page && (
        <iframe key={run} ref={onReady} title="Preview" srcDoc={page} sandbox="allow-scripts" className={settings.screen === 'Phone' ? 'h-full w-[23.4rem] max-w-full border-x border-border' : 'size-full'} />
      )}
    </div>
  )
}
