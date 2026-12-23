import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // Installed into any React app, so plain <img> is correct here.
  { files: ['registry/**', 'catalog/**'], rules: { '@next/next/no-img-element': 'off' } },
  // Particles are kept in a ref and moved in place by the frame loop, which React never looks at.
  { files: ['bubble-rise', 'dot-grid', 'hex-cells', 'snow-drift', 'star-field'].map((name) => `registry/ui/${name}.tsx`), rules: { 'react-hooks/immutability': 'off' } },
  // A leading underscore says a name is there on purpose and not used.
  { rules: { '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true }] } },
  globalIgnores(['.next/**', 'public/**', 'next-env.d.ts', 'tests/fixtures/**', '.superpowers/**', 'src/__examples/**', 'packages/*/dist/**', 'packages/*/.build/**']),
])
