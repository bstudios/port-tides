import fs from "fs";
import path from "path";
import { DateTime } from "luxon";
import TidalData from "../data/tides.json" with { type: "json" };
import { llmsTxt, monthMarkdown } from "../src/tideMarkdown";
import type { TidesJson_TopLevel } from "../src/types";

/**
 * Writes a Markdown copy of every monthly tide table next to its PDF and CSV,
 * plus /llms.txt as an index of them. Run as part of the build rather than
 * committed, so they can never drift from data/tides.json.
 */
const { schedule, pdfs } = TidalData as TidesJson_TopLevel;

for (const pdf of pdfs) {
  const days = schedule.filter((day) => day.date.startsWith(pdf.date.substring(0, 7)));
  if (days.length === 0) continue;
  const file = path.join("public/tide-tables", pdf.url + ".md");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, monthMarkdown(pdf, days));
}

// The site only lists tables up to twelve months ahead, so the index does too.
const cutoff = DateTime.now().setZone("Europe/London").startOf("month").plus({ years: 1 }).toISODate()!;
fs.writeFileSync("public/llms.txt", llmsTxt(pdfs.filter((pdf) => pdf.date < cutoff)));

console.log(`Generated ${pdfs.length} Markdown tide tables and public/llms.txt`);
