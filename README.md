# Porthmadog Tide Times

The fifth iteration of this site is a Tanstack Start App. Styling framework is Mantine. 

## Development

The site runs on Cloudflare Workers and uses the [Cloudflare CLI](https://developers.cloudflare.com/cf/) (`cf`). The Worker is configured in `cloudflare.config.ts`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Local development server on port 3000 |
| `npm run build` | Generates the iCal and Markdown files, then builds and prerenders the site into `.cloudflare/output` |
| `npm run serve` | Serves the last build locally |
| `npm test` | Unit tests |
| `npm run deploy` | Builds and deploys from your machine (needs `cf auth login`) |

## Deployment

[Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) builds and deploys every push. There are no GitHub Actions workflows.

| Branch | Build command | Deploy command |
| --- | --- | --- |
| `main` | `npm run build` | `npx cf deploy --prebuilt` |
| Any other | `npm run build` | `npm run upload-preview` (uploads a preview version named after the branch, no production traffic) |

## Copyright Information 

All Tidal Data is ©Crown Copyright. Reproduced by permission of the Controller of Her Majesty's Stationery Office and the UK Hydrographic Office (www.ukho.gov.uk). No tidal data may be reproduced without the expressed permission of the UKHO Licencing Department.

Tidal Predictions are provided for use by all water users though the developers of this site can not be held accountable for the accuracy of this data or any accidents that result from the use of this data.