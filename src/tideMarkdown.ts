import { DateTime } from "luxon";
import { formatTime, LONDON, SITE_URL } from "./format";
import type { TidesJson_PDFObject, TidesJson_ScheduleObject } from "./types";

/**
 * Plain-text versions of the tide tables, for LLMs and other programs that
 * would otherwise have to dig the numbers out of the HTML. Each file has to
 * make sense with no surrounding page: full dates, the time zone, the units and
 * what is *not* in the data are all spelled out.
 *
 * Pure functions - scripts/generate-llm-files.ts writes the results to disk.
 */

const COPYRIGHT =
  "Tidal data is ©Crown Copyright, reproduced by permission of the Controller of Her Majesty's Stationery Office and the UK Hydrographic Office (www.ukho.gov.uk). No tidal data may be reproduced without the expressed permission of the UKHO licensing department.";

const CAVEATS =
  "These are predictions, not observations, and are not to be used for navigation. Actual water levels in the Glaslyn estuary vary with river flow, wind and atmospheric pressure. No warranty is provided for the accuracy of this data.";

const height = (h: string) => Number(h).toFixed(1);

const timeZoneNote = (days: TidesJson_ScheduleObject[]): string => {
  const offsets = [days[0], days[days.length - 1]].map((day) =>
    DateTime.fromSQL(day.date + " 12:00:00", { zone: LONDON }).offset
  );
  if (offsets[0] !== offsets[1]) {
    return "UK local time (Europe/London). The clocks change during this month, so each time is the local time in force on that date.";
  }
  return offsets[0] === 0
    ? "UK local time (Europe/London), which is GMT (UTC+0) for the whole of this month."
    : "UK local time (Europe/London), which is BST (UTC+1) for the whole of this month.";
};

export const monthMarkdown = (
  pdf: TidesJson_PDFObject,
  days: TidesJson_ScheduleObject[]
): string => {
  // One self-contained line per day rather than a table: a program that
  // searches for a date gets everything it needs on that line, with labels,
  // instead of a row whose meaning depends on a header thirty lines above it.
  const lines = days.map((day) => {
    const highWater = day.groups
      .map((tide) => `${formatTime(tide.time)} (${height(tide.height)} m)`)
      .join(" and ");
    const weekday = DateTime.fromSQL(day.date).toFormat("cccc");
    return `- ${day.date} (${weekday}): high water ${highWater}; sunrise ${day.sunrise}, sunset ${day.sunset}`;
  });

  return `# Porthmadog tide times: ${pdf.name}

High water (high tide) predictions for Porthmadog, North Wales, United Kingdom. Also used for Borth-y-gest, Morfa Bychan and Black Rock Sands.

- Times: ${timeZoneNote(days)} 24-hour clock.
- Heights: metres above chart datum.
- High water only. Low water times are not published for Porthmadog. Some days have one high water rather than two.
- Web page: ${SITE_URL}/tide-tables/${pdf.url}
- Other formats: [PDF](${SITE_URL}/tide-tables/${pdf.filename}), [CSV](${SITE_URL}/tide-tables/${pdf.url}.csv)

## High water by date

${lines.join("\n")}

${CAVEATS}

${COPYRIGHT}
`;
};

export const llmsTxt = (pdfs: TidesJson_PDFObject[]): string => {
  const years = [...new Set(pdfs.map((pdf) => pdf.date.substring(0, 4)))].reverse();
  const sections = years.map((year) => {
    const months = pdfs
      .filter((pdf) => pdf.date.startsWith(year))
      .map((pdf) => `- [${pdf.name}](${SITE_URL}/tide-tables/${pdf.url}.md)`);
    return `## ${year}\n\n${months.join("\n")}`;
  });

  return `# Porthmadog Tide Times

> Free high water (high tide) predictions for Porthmadog, North Wales, United Kingdom, and the nearby Borth-y-gest, Morfa Bychan and Black Rock Sands. Data covers ${pdfs[0].name} to ${pdfs[pdfs.length - 1].name}.

Things to know before quoting this data:

- Times are UK local time (Europe/London): GMT in winter, BST in summer.
- Heights are metres above chart datum.
- Only high water is published. Low water times are not available for Porthmadog; the curve on the tide graph pages is an estimate and is unreliable.
- ${CAVEATS}
- ${COPYRIGHT}

## How to find a tide time

- A whole month as Markdown: \`${SITE_URL}/tide-tables/YYYY/MM.md\` (for example ${SITE_URL}/tide-tables/${pdfs[pdfs.length - 1].url}.md). Also available as \`.csv\` and \`.pdf\`.
- A whole month as a web page: \`${SITE_URL}/tide-tables/YYYY/MM\`
- One day, with an estimated tidal curve: \`${SITE_URL}/tide-graph/YYYY-MM-DD\`
- The next seven days and the next high water: ${SITE_URL}/
- Calendar feed (iCalendar) of the coming year: ${SITE_URL}/porthmadog-tides.ical

${sections.join("\n\n")}
`;
};
