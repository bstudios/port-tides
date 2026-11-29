import { LinkButton } from "@/components/ui/LinkButton";
import { SITE_URL } from "@/format";
import { Accordion, Anchor, Button, Code, CopyButton, Group, List, Stack, Text } from "@mantine/core";
import { IconCalendarPlus, IconCopy, IconCopyCheck, IconHome } from "@tabler/icons-react";
import { createFileRoute } from '@tanstack/react-router';
import Layout from "../components/navigation/Layout";

// A fixed address, not window.location.origin: the server has no window, so the
// page it sent had no domain in the URL and the browser then changed it.
const ICAL_URL = SITE_URL + "/porthmadog-tides.ical";
const WEBCAL_URL = ICAL_URL.replace("https://", "webcal://");

export const Route = createFileRoute('/ical')({
  component: PostsIndexComponent,
  head: () => ({
    meta: [
      {
        title: 'Tide Times in your Calendar - Porthmadog Tide Times',
      },
      {
        name: 'description',
        content: 'Subscribe to Porthmadog tide times in Google Calendar, Apple Calendar, or Outlook.',
      },
      { property: 'og:title', content: 'Tide Times in your Calendar - Porthmadog Tide Times' },
      { property: 'og:url', content: 'https://port-tides.com/ical' },
    ],
    links: [
      {
        rel: 'canonical',
        href: `https://port-tides.com/ical`,
      },
    ],
    scripts: [
      {
        type: 'application/ld+json',
        children: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'HowTo',
          name: 'How to add Tide Times to your Calendar',
          description: 'A tutorial on how to subscribe to Porthmadog Tide Times in Google Calendar, Apple Calendar, or Outlook using an iCal link.',
          totalTime: 'PT2M',
          tool: [
            {
              '@type': 'HowToTool',
              name: 'Calendar App'
            }
          ],
          step: [
            {
              '@type': 'HowToStep',
              name: 'Copy iCal URL',
              text: 'Copy the dynamic iCal URL provided on the page.'
            },
            {
              '@type': 'HowToStep',
              name: 'Open Calendar Settings',
              text: 'Navigate to the "Add Calendar" or "Subscribe" section in your calendar application (Google, Apple, or Outlook).'
            },
            {
              '@type': 'HowToStep',
              name: 'Subscribe',
              text: 'Paste the URL and confirm the subscription to see tide times in your view.'
            }
          ],
          publisher: {
            '@type': 'Organization',
            name: 'Porthmadog Tide Times',
          },
        }),
      },
    ],
  }),
  headers: () => {
    return {
      'Cache-Control': `public, max-age=604800, s-maxage=31536000`, // Cache for 7 days client side, 1 year CDN side
    }
  },
})

function CopyUrlStep() {
  return (
    <List.Item>
      Copy the URL <Code>{ICAL_URL}</Code>
      <CopyButton value={ICAL_URL}>
        {({ copied, copy }) => (
          <Button
            variant="outline"
            size="compact-sm"
            ml="xs"
            onClick={copy}
            aria-label="Copy calendar URL"
            leftSection={copied ? <IconCopyCheck size={14} /> : <IconCopy size={14} />}
          >
            {copied ? "Copied" : "Copy"}
          </Button>
        )}
      </CopyButton>
    </List.Item>
  );
}

function PostsIndexComponent() {
  return (
    <Layout
      title="Tide Times in your Calendar"
      headerButtons={
        <LinkButton to="/" leftSection={<IconHome size={14} />} variant="light">
          Homepage
        </LinkButton>
      }
    >
      <Stack gap="xs" mb="lg">
        <Text size="lg">
          Subscribe once and the next year of Porthmadog high tides appears in
          your calendar and stays up to date.
        </Text>
        <Group>
          <Button
            component="a"
            href={WEBCAL_URL}
            size="md"
            leftSection={<IconCalendarPlus size={18} />}
          >
            Subscribe in your calendar app
          </Button>
        </Group>
        <Text c="dimmed" size="sm">
          Works on iPhone, iPad, Mac and Outlook for desktop. If nothing
          happens, or you use Google Calendar, follow the steps below.
        </Text>
      </Stack>
      <Accordion multiple defaultValue={["google", "apple", "outlook"]}>
        <Accordion.Item value="google">
          <Accordion.Control>
            <Text size="xl" fw={500}>
              Google Calendar
            </Text>
          </Accordion.Control>
          <Accordion.Panel>
            <List type="ordered" spacing="xs">
              <CopyUrlStep />
              <List.Item>
                Open{" "}
                <Anchor
                  href="https://calendar.google.com/calendar/u/0/r/settings/addbyurl"
                  target="_blank"
                  rel="noopener"
                >
                  Google Calendar's "Add from URL" page
                </Anchor>{" "}
                on a computer. (Or click the <em>+</em> next to{" "}
                <em>Other calendars</em> and choose <em>From URL</em>.)
              </List.Item>
              <List.Item>
                Paste the URL into the field named <em>URL of calendar</em> and
                click <em>Add calendar</em>.
              </List.Item>
              <List.Item>
                After a few seconds, it should appear in your calendar, including
                on your phone. If it does not, try reloading Google Calendar.
              </List.Item>
            </List>
          </Accordion.Panel>
        </Accordion.Item>
        <Accordion.Item value="apple">
          <Accordion.Control>
            <Text size="xl" fw={500}>
              Apple Calendar
            </Text>
          </Accordion.Control>
          <Accordion.Panel>
            <List type="ordered" spacing="xs">
              <CopyUrlStep />
              <List.Item>
                In Apple Calendar, click the <em>File</em> menu and choose{" "}
                <em>New Calendar Subscription…</em>.
              </List.Item>
              <List.Item>
                Paste the URL into the dialog that appears and click{" "}
                <em>Subscribe</em>.
              </List.Item>
              <List.Item>
                A window with settings of the calendar subscription will
                appear. Set <em>Auto-refresh</em> to <em>Every hour</em> to
                keep your calendar up to date and click <em>OK</em>.
              </List.Item>
            </List>
          </Accordion.Panel>
        </Accordion.Item>
        <Accordion.Item value="outlook">
          <Accordion.Control>
            <Text size="xl" fw={500}>
              Outlook
            </Text>
          </Accordion.Control>
          <Accordion.Panel>
            <List type="ordered" spacing="xs">
              <CopyUrlStep />
              <List.Item>
                In Outlook, click <em>Open Calendar</em> and choose{" "}
                <em>From Internet…</em>.
              </List.Item>
              <List.Item>
                Paste the URL into the Outlook dialog that appears and click{" "}
                <em>OK</em>.
              </List.Item>
              <List.Item>
                After a few seconds, Outlook will ask if the internet calendar
                should be added. Click <em>Yes</em>.
              </List.Item>
            </List>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
    </Layout>
  );
};
