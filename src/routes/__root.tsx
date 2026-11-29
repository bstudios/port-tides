import { ColorSchemeScript, MantineProvider, createTheme, mantineHtmlProps } from '@mantine/core';
import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import { TanStackDevtools } from '@tanstack/react-devtools';
import { HeadContent, Scripts, createRootRoute, createRoute, redirect } from '@tanstack/react-router';
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools';

export const theme = createTheme({});
const SITE_DESCRIPTION = "Free tidal predictions for the seaside town of Porthmadog and its beautiful estuary. The best place to get tide times for Porthmadog, Borth-y-gest, Morfa Bychan and Black rock sands";
export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Porthmadog Tide Times',
      },
      {
        name: 'description',
        content: SITE_DESCRIPTION,
      },
      // Child routes override title and description; these are the fallbacks
      // link previews use when a page is shared.
      { property: 'og:site_name', content: 'Porthmadog Tide Times' },
      { property: 'og:type', content: 'website' },
      { property: 'og:locale', content: 'en_GB' },
      { property: 'og:image', content: 'https://port-tides.com/icon.png' },
      { name: 'twitter:card', content: 'summary' },
      { name: 'color-scheme', content: 'light dark' },
    ],
    links: [
      {
        rel: 'icon',
        href: '/favicon.ico',
      },
    ],
  }),
  shellComponent: RootDocument,
  headers: () => {
    return {
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
      'X-Content-Type-Options': 'nosniff',
    }
  },
})
function RootDocument({ children }: { children: React.ReactNode }) {
  // MantineProvider sits inside <body>: it renders <style> tags of its own,
  // and wrapped around <html> those ended up outside the document.
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript defaultColorScheme="auto" />
        <HeadContent />
      </head>
      <body>
        <MantineProvider theme={theme} defaultColorScheme="auto">
          {children}
          <TanStackDevtools
            config={{
              position: 'bottom-right',
            }}
            plugins={[
              {
                name: 'Tanstack Dev Tools',
                render: <TanStackRouterDevtoolsPanel />,
              },
            ]}
          />
        </MantineProvider>
        <Scripts />
        {/* Cloudflare Web Analytics */}
        <script
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "76db1fe9db1d4f84a59c500789b9d26e"}'
        />
        {/* End Cloudflare Web Analytics */}
      </body>
    </html>
  )
}
export const historicalTablesRedirect = createRoute({
  getParentRoute: () => Route,
  path: '/historical-tables', // Catches all unmatched paths
  beforeLoad: () => {
    // Redirect all unmatched routes to the homepage or a 404 page
    return redirect({ to: '/tide-tables', replace: true });
  },
});