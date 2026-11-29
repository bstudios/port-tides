import { formatHeight, formatTime, LONDON } from "@/format";
import { Badge, Button, Group, Table } from "@mantine/core";
import { IconChartHistogram, IconSunrise } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import { DateTime } from "luxon";
import React from "react";
import { TidesJson_ScheduleObject } from "../../types";
import classes from "./TideTable.module.css";

/** Shown from the sm breakpoint up, hidden on phones until asked for. */
type SunColumns = "auto" | "show" | "hide";

export function TideTable({ data }: { data: TidesJson_ScheduleObject[] }) {
  const [sun, setSun] = React.useState<SunColumns>("auto");

  // Which row is "today" is only known in the browser. These pages are
  // prerendered and cached for a long time, so a date worked out during render
  // would be baked into the HTML and be wrong for almost everyone who got it.
  const [today, setToday] = React.useState<string | null>(null);
  React.useEffect(() => {
    setToday(DateTime.now().setZone(LONDON).toISODate());
  }, []);

  const sunIcon = <IconSunrise size={12} />;
  return (
    <>
      <Group justify="flex-end" mb="xs">
        {sun === "auto" ? (
          <>
            <Button variant="subtle" size="compact-sm" hiddenFrom="sm" leftSection={sunIcon} onClick={() => setSun("show")}>
              Show sunrise and sunset
            </Button>
            <Button variant="subtle" size="compact-sm" visibleFrom="sm" leftSection={sunIcon} onClick={() => setSun("hide")}>
              Hide sunrise and sunset
            </Button>
          </>
        ) : (
          <Button variant="subtle" size="compact-sm" leftSection={sunIcon} onClick={() => setSun(sun === "show" ? "hide" : "show")}>
            {sun === "show" ? "Hide" : "Show"} sunrise and sunset
          </Button>
        )}
      </Group>
      <Table highlightOnHover stickyHeader stickyHeaderOffset={60} className={classes.table} data-sun={sun}>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Date</Table.Th>
            <Table.Th className={classes.sun}>Sunrise</Table.Th>
            <Table.Th>1st high water</Table.Th>
            <Table.Th>2nd high water</Table.Th>
            <Table.Th className={classes.sun}>Sunset</Table.Th>
            <Table.Th><span className={classes.wide}>Graph</span></Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {data.map((day) => {
            const date = DateTime.fromSQL(day.date);
            const weekday = date.toFormat("cccc");
            return (
              <Table.Tr key={day.date} className={day.date === today ? classes.today : undefined}>
                <Table.Th scope="row" fw={400}>
                  <time dateTime={day.date}>
                    {weekday.slice(0, 3)}
                    <span className={classes.wide}>{weekday.slice(3)}</span>{" "}
                    {date.toFormat("d")}
                  </time>
                  {day.date === today ? <Badge ml="xs" size="sm">Today</Badge> : null}
                </Table.Th>
                <Table.Td className={classes.sun}>{day.sunrise}</Table.Td>
                {[0, 1].map((i) => {
                  const tide = day.groups[i];
                  return (
                    <Table.Td key={i} className={classes.tide}>
                      {tide ? (
                        <>
                          <span className={classes.time}>{formatTime(tide.time)}</span>{" "}
                          <span className={classes.height}>{formatHeight(tide.height)}</span>
                        </>
                      ) : null}
                    </Table.Td>
                  );
                })}
                <Table.Td className={classes.sun}>{day.sunset}</Table.Td>
                <Table.Td>
                  <Link
                    to="/tide-graph/$date"
                    params={{ date: day.date }}
                    className={classes.graphLink}
                    aria-label={"Tide graph for " + date.toFormat("d MMMM")}
                  >
                    <span className={classes.wide}>Graph</span>
                    <IconChartHistogram size={14} />
                  </Link>
                </Table.Td>
              </Table.Tr>
            );
          })}
        </Table.Tbody>
      </Table>
    </>
  );
}
