export type Theme = 'light' | 'dark'

export function resolveTheme(stored: string | null, prefersDark: boolean): Theme {
  if (stored === 'light' || stored === 'dark') return stored
  return prefersDark ? 'dark' : 'light'
}

/** Runs in <head> so the page never flashes the wrong theme. */
export const themeScript = `
var stored = null;
try { stored = localStorage.getItem('theme') } catch (e) {}
var theme = (${resolveTheme.toString()})(stored, matchMedia('(prefers-color-scheme: dark)').matches);
document.documentElement.classList.toggle('dark', theme === 'dark');
`
