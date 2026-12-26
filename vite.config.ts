import { cloudflare } from '@cloudflare/vite-plugin'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const config = defineConfig({
  // Resolve the "@/..." alias from tsconfig.json (built into Vite 8)
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    cloudflare({ viteEnvironment: { name: 'ssr' } }), // Reads cloudflare.config.ts
    tanstackStart({
      // Route discovery reports the tide tables index as "/tide-tables/", and links to it as "/tide-tables". Keep only the latter in the sitemap.
      pages: [{ path: '/tide-tables/', sitemap: { exclude: true } }],
      prerender: {
        enabled: true,
        crawlLinks: true, // Render dynamic routes like the tide table pages because they are linked to from pages
        autoStaticPathsDiscovery: true,
        concurrency: 14, // Cloudflare workers build runs out of memory quite easily
        // Do not prerender the home page, tide tables page (as both of these are dynamic and limited to 12 months in advance) or PDFs/CSVs/Markdown/iCal (as these get copied from the public directory)
        filter: ({ path }) => {
          const page = path.replace(/\/+$/, '') // Discovered paths can arrive as "/tide-tables/"
          return page !== "" && page !== "/tide-tables" && !/\.(pdf|csv|md|ical)$/.test(page)
        },
      },
      sitemap: {
        enabled: true,
        host: 'https://port-tides.com',
      },
    }),
    viteReact(),
  ],
})

export default config
