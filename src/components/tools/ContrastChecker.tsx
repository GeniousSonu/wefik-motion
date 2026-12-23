'use client'

import { useState } from 'react'
import { contrast, nearestPassing, parseHex } from '@/lib/oklch'
import { Bench, Colour, Output, quiet } from './ui'

const rules = [
  ['Body text, AA', 4.5],
  ['Large text and icons, AA', 3],
  ['Body text, AAA', 7],
  ['Large text, AAA', 4.5],
] as const

export function ContrastChecker() {
  const [text, setText] = useState('#5f6b7a')
  const [back, setBack] = useState('#ffffff')
  const ink = parseHex(text) ? text : '#000000'
  const paper = parseHex(back) ? back : '#ffffff'
  const ratio = contrast(ink, paper)
  const fixes = ([4.5, 7] as const).map((goal) => ({ goal, color: nearestPassing(ink, paper, goal) }))

  return (
    <Bench
      controls={
        <>
          <Colour label="Text" value={text} onChange={setText} />
          <Colour label="Background" value={back} onChange={setBack} />
          <button
            type="button"
            onClick={() => {
              setText(back)
              setBack(text)
            }}
            className={quiet}
          >
            Swap them
          </button>
          <ul className="space-y-2 border-t border-border pt-4 text-sm">
            {rules.map(([label, goal]) => (
              <li key={label} className="flex justify-between gap-3">
                <span>
                  {label} <span className="text-muted">{goal}:1</span>
                </span>
                <span className={ratio >= goal ? 'font-medium text-emerald-800 dark:text-emerald-400' : 'font-medium text-red-700 dark:text-red-400'}>{ratio >= goal ? 'Pass' : 'Fail'}</span>
              </li>
            ))}
          </ul>
        </>
      }
    >
      <div className="space-y-4 rounded-xl border border-border p-8" style={{ background: paper, color: ink }}>
        <p className="text-4xl font-semibold tracking-tight">Large words, clearly read</p>
        <p className="max-w-prose">Small text is where contrast is lost first. Read this line on a phone, outside, with the brightness down, and then decide.</p>
      </div>
      <p role="status" className="font-mono text-3xl">
        {ratio.toFixed(2)}
        <span className="text-muted">:1</span>
      </p>
      {fixes.map(({ goal, color }) =>
        ratio >= goal ? null : color ? (
          <div key={goal} className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface p-3 text-sm">
            <span aria-hidden="true" className="size-8 rounded-md border border-border" style={{ background: color }} />
            <span className="grow">
              Nearest text colour that reaches {goal}:1 is <code className="font-mono">{color}</code>
            </span>
            <button type="button" onClick={() => setText(color)} className={quiet}>
              Use it
            </button>
          </div>
        ) : (
          <p key={goal} className="text-sm text-muted">
            No shade of this colour reaches {goal}:1 on that background.
          </p>
        ),
      )}
      <Output title="CSS" code={`color: ${ink};\nbackground-color: ${paper};`} />
    </Bench>
  )
}
