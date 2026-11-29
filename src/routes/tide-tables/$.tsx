import { DataInformation } from "@/components/navigation/DataInformation";
import Layout from "@/components/navigation/Layout";
import { TideTable } from "@/components/tideTables/TideTable";
import { LinkButton } from "@/components/ui/LinkButton";
import { SITE_URL } from "@/format";
import { getTidesForMonth } from "@/readTideTimes";
import { Box, Button, Menu } from "@mantine/core";
import {
  IconArrowLeft,
  IconDownload,
  IconFileTypeCsv,
  IconFileTypePdf,
  IconMarkdown,
} from "@tabler/icons-react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { DateTime } from "luxon";

export const Route = createFileRoute("/tide-tables/$")({
  loader: async ({ params }) => {
    const url = params._splat;
    if (!url) {
      throw notFound();
    }
    return await getTidesForMonth({
      data: {
        url,
      }
    });
  },
  component: TideTablePageComponent,
  head: ({ loaderData }) => {
    const pdf = loaderData?.pdf;
    if (!pdf) return { meta: [] };
    const month = DateTime.fromSQL(pdf.date);
    const monthName = month.toFormat("MMMM yyyy");
    const pageTitle = monthName + " Porthmadog Tide Table";
    const description = `High tide times and heights for Porthmadog, Borth-y-gest, Morfa Bychan and Black Rock Sands for every day of ${monthName}, with sunrise and sunset. Free to view, print or download.`;
    const pageUrl = `${SITE_URL}/tide-tables/${pdf.url}`;

    return {
      meta: [
        { title: pageTitle },
        { name: 'description', content: description },
        { property: 'og:title', content: pageTitle },
        { property: 'og:description', content: description },
        { property: 'og:url', content: pageUrl },
      ],
      links: [
        {
          rel: 'canonical',
          href: pageUrl,
        },
        // The same table as plain text, for LLMs and other programs.
        { rel: 'alternate', type: 'text/markdown', href: `/tide-tables/${pdf.url}.md` },
        { rel: 'alternate', type: 'text/csv', href: `/tide-tables/${pdf.url}.csv` },
      ],
      scripts: [
        {
          type: 'application/ld+json',
          children: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: pageTitle,
            description,
            url: pageUrl,
            publisher: {
              '@type': 'Organization',
              name: 'Porthmadog Tide Times',
            },
            mainEntity: {
              '@type': 'Dataset',
              name: pageTitle,
              description: `Predicted high water times (UK local time) and heights (metres above chart datum) for Porthmadog, North Wales, for ${monthName}. Low water is not included.`,
              temporalCoverage: `${month.toISODate()}/${month.endOf('month').toISODate()}`,
              spatialCoverage: {
                '@type': 'Place',
                name: 'Porthmadog, Gwynedd, Wales, United Kingdom',
              },
              isAccessibleForFree: true,
              // Deliberately no `license`: the data is not openly licensed.
              copyrightNotice: 'Tidal data is ©Crown Copyright, reproduced by permission of the UK Hydrographic Office. It may not be reproduced without the permission of the UKHO licensing department.',
              copyrightHolder: {
                '@type': 'Organization',
                name: 'UK Hydrographic Office',
                url: 'https://www.ukho.gov.uk',
              },
              distribution: [
                { '@type': 'DataDownload', encodingFormat: 'text/markdown', contentUrl: `${pageUrl}.md` },
                { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `${pageUrl}.csv` },
                { '@type': 'DataDownload', encodingFormat: 'application/pdf', contentUrl: `${pageUrl}.pdf` },
              ],
            }
          }),
        },
      ],
    };
  },
  headers: () => {
    return {
      'Cache-Control': `public, max-age=604800, s-maxage=31536000`, // Cache for 7 days client side, 1 year CDN side
    }
  },
});

function TideTablePageComponent() {
  const { pdf, tides } = Route.useLoaderData();

  const firstDayOfMonth = pdf.date;
  const pageTitle =
    DateTime.fromSQL(firstDayOfMonth).toFormat("MMMM yyyy") + " Porthmadog Tide Table";

  return (
    <Layout
      title={pageTitle}
      headerButtons={
        <>
          <LinkButton to="/tide-tables" leftSection={<IconArrowLeft size={14} />} variant="light">
            Other Months
          </LinkButton>
          <Menu position="bottom-end">
            <Menu.Target>
              <Button variant="light" rightSection={<IconDownload size={14} />}>
                Download
              </Button>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Item
                leftSection={<IconFileTypePdf size={14} />}
                variant="light"
                component="a"
                href={"/tide-tables/" + pdf.filename}
                download
              >
                Download Standard PDF
              </Menu.Item>
              <Menu.Item
                leftSection={<IconFileTypePdf size={14} />}
                variant="light"
                component="a"
                href={"/tide-tables/" + pdf.filename.replace(".pdf", "-compact.pdf")}
                download
              >
                Download Compact PDF
              </Menu.Item>
              <Menu.Item
                leftSection={<IconFileTypeCsv size={14} />}
                variant="light"
                component="a"
                href={"/tide-tables/" + pdf.filename.replace(".pdf", ".csv")}
                download
              >
                Download CSV
              </Menu.Item>
              <Menu.Item
                leftSection={<IconMarkdown size={14} />}
                component="a"
                href={"/tide-tables/" + pdf.url + ".md"}
              >
                View as plain text (Markdown)
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </>
      }
    >
      <TideTable data={tides} />
      <Box py="md">
        <DataInformation />
      </Box>
    </Layout >
  );
}
