import react from '@vitejs/plugin-react'
import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url))

const blocks = readdirSync(path('./registry/blocks')).map((file) => file.replace(/\.tsx$/, ''))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      ...blocks.map((name) => ({ find: `@/components/${name}`, replacement: path(`./registry/blocks/${name}`) })),
      { find: /^@\/components\/ui\//, replacement: path('./registry/ui/') },
      { find: /^@\/hooks\/wefik\//, replacement: path('./registry/hooks/') },
      { find: /^@\/lib\/wefik\//, replacement: path('./registry/lib/') },
      { find: /^@\/wasp-tools\//, replacement: path('./packages/wasp/src/tools/') },
      { find: /^@\/catalog\//, replacement: path('./catalog/') },
      { find: /^@\//, replacement: path('./src/') },
    ],
  },
  test: {
    environment: 'jsdom',
    globals: true,
    // Finding things by role in the full sidebar takes jsdom a few seconds when other suites run beside it.
    testTimeout: 20_000,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/unit/**/*.test.{ts,tsx}'],
  },
})
