'use client'

import { useState } from 'react'

export default function ThemeButton() {
  const [dark, setDark] = useState(false)

  return (
    <div className={dark ? 'dark' : 'light'}>
      <div className="grid justify-items-center gap-4 rounded-2xl bg-white p-8 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-50">
        <p>This part of the page is {dark ? 'dark' : 'light'}.</p>
        <button type="button" onClick={() => setDark(!dark)} className="min-h-11 rounded-full bg-neutral-900 px-5 text-white dark:bg-white dark:text-neutral-900">
          Switch
        </button>
      </div>
    </div>
  )
}
