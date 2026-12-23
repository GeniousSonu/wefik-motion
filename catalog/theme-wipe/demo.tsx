'use client'

import { useState } from 'react'
import { ThemeWipe, type ThemeWipeProps } from '@/components/ui/theme-wipe'

export default function ThemeWipeDemo(props: Partial<ThemeWipeProps>) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  const isDark = theme === 'dark'

  return (
    <div
      className="flex min-h-[400px] flex-col items-center justify-center gap-6 rounded-2xl p-8 transition-colors duration-300"
      style={{ background: isDark ? '#0a0a0a' : '#fafaf9', color: isDark ? '#e5e5e5' : '#171717' }}
    >
      <ThemeWipe
        {...props}
        theme={props.theme ?? theme}
        onThemeChange={(next) => {
          if (props.onThemeChange) {
            props.onThemeChange(next)
          } else {
            setTheme(next)
          }
        }}
      />

      <p className="text-sm" style={{ color: isDark ? '#a3a3a3' : '#525252' }}>
        Current theme: <strong>{theme}</strong>
      </p>

      <p className="max-w-xs text-center text-xs" style={{ color: isDark ? '#a3a3a3' : '#525252' }}>
        On a real page the iris wipes the full viewport. Browsers without view transitions swap at once.
      </p>
    </div>
  )
}
