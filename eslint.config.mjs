import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // Installed into any React app, so plain <img> is correct here.
  { files: ['registry/**'], rules: { '@next/next/no-img-element': 'off' } },
  globalIgnores(['.next/**', 'public/**', 'next-env.d.ts', 'tests/fixtures/**', '.superpowers/**']),
])
