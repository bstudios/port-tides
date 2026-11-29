import { DataInformation } from "@/components/navigation/DataInformation";
import Layout from "@/components/navigation/Layout";
import { TidalGraph } from "@/components/tideGraph/TidalGraph";
import { LinkButton } from "@/components/ui/LinkButton";
import { formatHeight, formatTime, LONDON, SITE_URL } from "@/format";
import { getTidesForGraph } from "@/readTideTimes";
import {
  Alert,
  Box,
  Button,
  Group,
  List,
  Modal,
  Text,
  Title,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import {
  IconAlertTriangleFilled,
  IconArrowLeft,
  IconArrowRight,
  IconHome,
} from "@tabler/icons-react";
import { createFileRoute } from "@tanstack/react-router";
import { DateTime } from "luxon";
import React from "react";

export const Route = createFileRoute("/tide-graph/$date")({
  loader: async ({ params }) => {
    const { date } = params;
    const { day, nextDay, previousDay, highTides, graphStartTimestamp, graphEndTimestamp } = await getTidesForGraph({
      data: {
        date,
      },
    });
    return { day, nextDay, previousDay, highTides, graphStartTimestamp, graphEndTimestamp };
  },
  component: TideGraphPageComponent,
  head: ({ loaderData }) => {
    const day = loaderData?.day;
    if (!day) return { meta: [] };
    const dayName = DateTime.fromSQL(day.date).toFormat("d MMMM yyyy");
    const pageTitle = dayName + " Porthmadog Tide Graph";
    const highWater = day.groups
      .map((tide) => `${formatTime(tide.time)} (${formatHeight(tide.height)})`)
      .join(" and ");
    const description = `High tide at Porthmadog on ${DateTime.fromSQL(day.date).toFormat("cccc d MMMM yyyy")} is at ${highWater}. Sunrise ${day.sunrise}, sunset ${day.sunset}. Includes an estimated tidal curve for the day.`;
    const pageUrl = `${SITE_URL}/tide-graph/${day.date}`;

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

const WARNING_TEXT =
  "Tide Graphs for Porthmadog are not published by authoritative sources and should be considered highly unreliable due to seasonal river flows and poorly understood tidal dynamics in the estuary. This graph is produced by extrapolating from published high water times and heights.";

// The warning is always on the page above the graph. The blocking pop-up on top
// of it only comes back once this long after it was last acknowledged, rather
// than on every single graph.
const ACKNOWLEDGED_KEY = "tidal-graph-warning-acknowledged";
const ACKNOWLEDGED_FOR_MS = 30 * 24 * 60 * 60 * 1000;

const hasAcknowledged = () => {
  try {
    const at = Number(window.localStorage.getItem(ACKNOWLEDGED_KEY));
    return Number.isFinite(at) && Date.now() - at < ACKNOWLEDGED_FOR_MS;
  } catch {
    return false; // Storage unavailable (private mode): keep warning every time
  }
};

function TideGraphPageComponent() {
  const { day, nextDay, previousDay, highTides, graphStartTimestamp, graphEndTimestamp } = Route.useLoaderData();
  const isMobile = useMediaQuery('(max-width: 48em)');
  const date = DateTime.fromSQL(day.date);

  // Decided after mount: the server cannot know what this browser has seen.
  const [warningModalOpened, setWarningModalOpened] = React.useState(false);
  React.useEffect(() => {
    if (!hasAcknowledged()) setWarningModalOpened(true);
  }, []);
  const acknowledge = () => {
    try {
      window.localStorage.setItem(ACKNOWLEDGED_KEY, String(Date.now()));
    } catch {
      // Nothing to do - it will simply ask again next time
    }
    setWarningModalOpened(false);
  };

  return (
    <Layout
      title={date.toFormat("d MMMM yyyy") + " Porthmadog Tide Graph"}
      headerButtons={
        <>
          {previousDay ? (
            <LinkButton to="/tide-graph/$date" params={{ date: previousDay }} leftSection={<IconArrowLeft size={14} />} variant="light">
              {DateTime.fromSQL(previousDay).toFormat("d MMM")}
            </LinkButton>
          ) : null}
          <LinkButton to="/" variant="light" aria-label="Homepage">
            <IconHome size={14} />
          </LinkButton>
          {nextDay ? (
            <LinkButton to="/tide-graph/$date" params={{ date: nextDay }} rightSection={<IconArrowRight size={14} />} variant="light">
              {DateTime.fromSQL(nextDay).toFormat("d MMM")}
            </LinkButton>
          ) : null}
        </>
      }
    >
      <Modal
        opened={warningModalOpened}
        fullScreen={isMobile}
        withCloseButton={false}
        onClose={acknowledge}
        centered={!isMobile}
        title="Not to be used for navigation"
        overlayProps={{ backgroundOpacity: 0.55, blur: 3 }}
      >
        <Text>{WARNING_TEXT}</Text>
        <Group justify="right" mt="md">
          <Button onClick={acknowledge}>Acknowledge</Button>
        </Group>
      </Modal>

      {/* The published figures as text: the graph below only exists once
          JavaScript has run, so without this the page says nothing to search
          engines, LLMs or anyone on a slow connection. */}
      <Title order={2} size="h3" mb="xs">
        High water on <time dateTime={day.date}>{date.toFormat("cccc d MMMM yyyy")}</time>
      </Title>
      <List mb="xs" size="lg">
        {day.groups.map((tide) => (
          <List.Item key={tide.time}>
            <Text span fw={600} inherit>{formatTime(tide.time)}</Text>{" "}
            <Text span c="dimmed" inherit>{formatHeight(tide.height)}</Text>
          </List.Item>
        ))}
      </List>
      <Text mb="md">
        Sunrise {day.sunrise}, sunset {day.sunset}. Low water times are not published for Porthmadog.
      </Text>

      <Alert
        color="red"
        variant="light"
        mb="md"
        icon={<IconAlertTriangleFilled />}
        title="Estimated curve: not to be used for navigation"
      >
        {WARNING_TEXT}
      </Alert>

      <TidalGraph
        highTides={highTides}
        sunrise={DateTime.fromSQL(day.date + " " + day.sunrise, { zone: LONDON }).toMillis() / 1000}
        sunset={DateTime.fromSQL(day.date + " " + day.sunset, { zone: LONDON }).toMillis() / 1000}
        startTimestamp={graphStartTimestamp.getTime() / 1000}
        endTimestamp={graphEndTimestamp.getTime() / 1000}
      />
      <Box py="md">
        <DataInformation />
      </Box>
    </Layout>
  );
}
