import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^@\/components\/ui\//, replacement: path('./registry/ui/') },
      { find: /^@\/hooks\/wefik\//, replacement: path('./registry/hooks/') },
      { find: /^@\/lib\/wefik\//, replacement: path('./registry/lib/') },
      { find: /^@\/catalog\//, replacement: path('./catalog/') },
      { find: /^@\//, replacement: path('./src/') },
    ],
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/unit/**/*.test.{ts,tsx}'],
  },
})
