import { defineConfig } from 'vitest/config'

// Unit tests run in plain Node. vite.config.ts loads the Cloudflare and
// TanStack Start plugins, which start a Workers runtime the tests do not need.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: { include: ['src/**/*.test.ts'] },
})
