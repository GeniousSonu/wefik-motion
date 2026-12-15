'use client'

import { Icon } from './icons'
import { Tooltip } from './Tooltip'

export function ThemeToggle() {
  const toggle = () => {
    const dark = document.documentElement.classList.toggle('dark')
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light')
    } catch {
      // Storage can be blocked; the choice then lasts until reload.
    }
  }

  return (
    <Tooltip label="Theme" side="bottom">
      <button type="button" onClick={toggle} aria-label="Toggle colour theme" className="grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-raised hover:text-fg">
        <Icon name="sun" className="hidden size-4 dark:block" />
        <Icon name="moon" className="size-4 dark:hidden" />
      </button>
    </Tooltip>
  )
}
