import { defineConfig } from 'vitest/config'
import viteTsConfigPaths from 'vite-tsconfig-paths'

// Unit tests run in plain Node. vite.config.ts loads the Cloudflare and
// TanStack Start plugins, which start a Workers runtime the tests do not need.
export default defineConfig({
  plugins: [viteTsConfigPaths({ projects: ['./tsconfig.json'] })],
  test: { include: ['src/**/*.test.ts'] },
})
