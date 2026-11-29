import { LinkButton } from "@/components/ui/LinkButton";
import { formatHeight, formatTime, LONDON, SITE_URL } from "@/format";
import { getHomepageTides } from "@/readTideTimes";
import {
  Badge,
  Card,
  Center,
  Group,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import {
  IconArrowRight,
  IconCalendar,
  IconChartHistogram,
  IconChevronRight,
  IconRippleDown,
  IconRippleUp,
  IconTable
} from "@tabler/icons-react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { DateTime } from "luxon";
import * as React from "react";
import { findNextHighTide } from "../nextHighTide";
import Layout from "../components/navigation/Layout";

const DAYS_TO_DISPLAY = 7;

export const Route = createFileRoute('/')({
  component: App,
  loader: async () => {
    return getHomepageTides({ data: { daysToDisplay: DAYS_TO_DISPLAY } })
  },
  headers: async () => {
    return {
      'Cache-Control': `public, max-age=${60}, s-maxage=${60 * 5}, must-revalidate`,
    }
  },
  head: () => ({
    meta: [
      { property: 'og:title', content: 'Porthmadog Tide Times' },
      { property: 'og:url', content: SITE_URL },
    ],
    links: [
      {
        rel: 'canonical',
        href: SITE_URL,
      },
      { rel: 'alternate', type: 'text/plain', title: 'llms.txt', href: '/llms.txt' },
    ],
    scripts: [
      {
        type: 'application/ld+json',
        children: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Porthmadog Tide Times',
          url: SITE_URL,
          description: 'High water times and heights for Porthmadog, Borth-y-gest, Morfa Bychan and Black Rock Sands in North Wales.',
          inLanguage: 'en-GB',
        }),
      },
    ],
  }),
})

function App() {
  const { homepageTides, today, homepageFiles, nextHighTide: renderedNextHighTide } = Route.useLoaderData()
  // `today` is the Europe/London start of day as an absolute instant. Read it
  // back in that zone rather than the viewer's, otherwise a visitor west of
  // London gets yesterday's date in these links and month name.
  const londonToday = DateTime.fromJSDate(today).setZone(LONDON);

  // The countdown is worked out when the page is rendered, but that render can
  // be served from the edge cache (s-maxage 300) and the page can sit open in a
  // background tab or come back from bfcache long after that. Recompute it in
  // the browser from the tide data already in the loader - no network needed.
  // Seeded with the server's value so the first render matches the SSR markup.
  const [nextHighTide, setNextHighTide] = React.useState(renderedNextHighTide);
  const computedAt = React.useRef(Date.now());
  const refetched = React.useRef(false);
  const router = useRouter();

  React.useEffect(() => {
    const STALE_AFTER_MS = 5 * 60 * 1000;
    const recompute = () => {
      computedAt.current = Date.now();
      const next = findNextHighTide(homepageTides);
      setNextHighTide(next);
      // Left open long enough to outlast the ten days the loader fetched, so
      // the tide cards are stale too. Refetch, once, rather than silently
      // dropping the heading.
      if (!next && !refetched.current) {
        refetched.current = true;
        router.invalidate();
      }
    };
    const recomputeIfStale = () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - computedAt.current < STALE_AFTER_MS) return;
      recompute();
    };
    // On mount regardless of age: the markup we hydrated may itself have been
    // sitting in a cache for up to five minutes before it reached the browser.
    recompute();
    document.addEventListener("visibilitychange", recomputeIfStale);
    window.addEventListener("focus", recomputeIfStale);
    window.addEventListener("pageshow", recomputeIfStale);
    return () => {
      document.removeEventListener("visibilitychange", recomputeIfStale);
      window.removeEventListener("focus", recomputeIfStale);
      window.removeEventListener("pageshow", recomputeIfStale);
    };
  }, [homepageTides, router]);
  // The same seven days at every screen size. Picking a count per breakpoint in
  // JavaScript meant the server could only ever send the phone's three.
  const tidesToDisplay = homepageTides.slice(0, DAYS_TO_DISPLAY);

  return (
    <Layout>
      <Center>
        <Stack align="center" gap={"sm"}>
          <Title order={1} size={"h1"} mb={0}>
            Porthmadog Tide Times
          </Title>
          <Text fw={200}>North Wales, United Kingdom</Text>
        </Stack>
      </Center>
      {nextHighTide && (
        <Group justify="space-between" mb="sm" mt="sm">
          <Title order={2} size={"h2"} my="sm">
            Next High Tide is in {nextHighTide.hours > 0 ? `${nextHighTide.hours} hour${nextHighTide.hours > 1 ? "s" : ""} ` : ""}{nextHighTide.minutes} minute{nextHighTide.minutes !== 1 ? "s" : ""} at {nextHighTide.time} ({formatHeight(nextHighTide.height)})
          </Title>
          {((nextHighTide.hours > 1 || (nextHighTide.hours === 0 && nextHighTide.minutes > 30)) && (nextHighTide.hours < 5 || nextHighTide.hours > 7)) && <Badge size="xl" leftSection={nextHighTide.hours < 5 ? <IconRippleUp size={18} /> : <IconRippleDown size={18} />}>{nextHighTide.hours < 5 ? "Tide is coming in" : "Tide is going out"}</Badge>}{/** Don't show if the tide is less than 30 minutes away as the top of the tide is not an exact science with river flows, or if it's between 5 and 7 hours away as the bottom of the tide is ambigiously timed */}
        </Group>
      )}
      <Group justify="space-between" mb="sm" mt="sm">
        <Title order={2} size={"h3"}>
          High tide times for the next {DAYS_TO_DISPLAY} days
        </Title>
        <Group justify="flex-end" gap="xs">
          <LinkButton to="/tide-graph/$date" params={{ date: londonToday.toFormat("yyyy-LL-dd") }} rightSection={<IconChartHistogram size={14} />} variant="light">
            Today's Graph
          </LinkButton>
          <LinkButton to="/tide-tables/$" params={{ _splat: londonToday.toFormat("yyyy/LL") }} leftSection={<IconTable size={14} />} variant="light">
            {londonToday.toFormat("MMMM")} Tide Table
          </LinkButton>
        </Group>
      </Group>
      <SimpleGrid cols={{ base: 2, sm: 4, lg: 7 }} spacing="sm">
        {tidesToDisplay.map((element) => (
          <Card shadow="xs" withBorder padding={"xs"} key={element.date}>
            <Text size="lg" fw={500} mb={4}>
              <time dateTime={element.date}>
                {element.date === londonToday.toISODate()
                  ? "Today"
                  : DateTime.fromSQL(element.date).toFormat("ccc d MMM")}
              </time>
            </Text>
            {element.groups.map((tide) => (
              <Group justify="start" gap="xs" key={tide.time}>
                <Text size="lg" fw={600}>
                  {formatTime(tide.time)}
                </Text>
                <Text size="lg" c="dimmed">
                  {formatHeight(tide.height)}
                </Text>
              </Group>
            ))}
          </Card>
        ))}
      </SimpleGrid>
      <Group justify="space-between" mb="sm" mt="lg">
        <Title order={2} size={"h3"}>
          Monthly Tide Tables
        </Title>
        <Group justify="flex-end" gap="xs">
          <LinkButton to="/ical" rightSection={<IconCalendar size={14} />} variant="light">
            Add to Calendar
          </LinkButton>
          <LinkButton to="/tide-tables" rightSection={<IconArrowRight size={14} />} variant="light">
            View All
          </LinkButton>
        </Group>
      </Group>
      <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="sm">
        {homepageFiles.map((month) => (
          <Link
            to={"/tide-tables/" + month.url}
            style={{ textDecoration: "none" }}
            key={month.url}
          >
            <Card shadow="xs" withBorder padding={"xs"}>
              <Group justify="space-between" wrap="nowrap">
                <Text size="lg" fw={500}>
                  {month.name}
                </Text>
                <IconChevronRight size={18} />
              </Group>
            </Card>
          </Link>
        ))}
      </SimpleGrid>
    </Layout>
  );
};
