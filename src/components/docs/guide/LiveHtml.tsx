'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { useNearOnce } from '@/hooks/wefik/use-on-screen'
import { Icon } from '../icons'

/** A page without a framework, running in a frame of its own. Only the address of the engine is changed, to the copy this site has. */
export function LiveHtml({ code, title }: { code: string; title: string }) {
  // Only opened once it is in view: a frame nobody sees is slowed down by the browser, and its entrance would be missed.
  const box = useRef<HTMLDivElement>(null)
  const seen = useNearOnce(box, '0px')
  const look = '<style>:root{color-scheme:light dark}body{font:16px/1.6 system-ui,sans-serif;margin:0;padding:2rem;display:grid;gap:.5rem;align-content:center;min-height:100vh;box-sizing:border-box}h1{line-height:1.1;margin:0}ul,p{margin:0}</style>'
  return (
    <div className="space-y-3">
      <div ref={box} className="preview-stage h-72 overflow-hidden rounded-md border border-border">
        {seen && <iframe title={`${title}, running`} srcDoc={look + code.replace('/wasp.min.js', '/wasp/wasp.min.js')} sandbox="allow-scripts" className="block size-full bg-white dark:bg-black" />}
      </div>
      <Link href="/docs/wasp/frameworks#no-framework" className="inline-flex min-h-8 items-center gap-2 text-sm text-muted underline-offset-4 hover:text-fg hover:underline">
        <Icon name="link" className="size-3.5" />
        Where wasp.min.js comes from
      </Link>
    </div>
  )
}
