import { describe, expect, it } from "vitest";
import { formatHeight, formatTime } from "./format";
import { llmsTxt, monthMarkdown } from "./tideMarkdown";

const pdf = (url: string, name: string) => ({
  name,
  date: url.replace("/", "-") + "-01",
  filename: url + ".pdf",
  htmlfilename: url + ".html",
  url,
});
const day = (date: string, ...tides: Array<[string, string]>) => ({
  date,
  groups: tides.map(([time, height]) => ({ time, height })),
  sunrise: "07:14",
  sunset: "16:48",
});

describe("format", () => {
  it("shows heights to one decimal place", () => {
    expect(formatHeight("4.827")).toBe("4.8m");
    expect(formatHeight("4.2")).toBe("4.2m");
    expect(formatHeight("5")).toBe("5.0m");
  });
  it("drops seconds from times", () => {
    expect(formatTime("00:16:00")).toBe("00:16");
  });
});

describe("monthMarkdown", () => {
  const markdown = monthMarkdown(pdf("2026/11", "November 2026"), [
    day("2026-11-01", ["00:16:00", "4.159"], ["12:46:00", "4.170"]),
    day("2026-11-16", ["12:20:00", "3.776"]),
  ]);

  it("writes one self-describing line per day", () => {
    expect(markdown).toContain("- 2026-11-01 (Sunday): high water 00:16 (4.2 m) and 12:46 (4.2 m); sunrise 07:14, sunset 16:48");
  });
  it("lists a single high water on days that only have one", () => {
    expect(markdown).toContain("- 2026-11-16 (Monday): high water 12:20 (3.8 m); sunrise 07:14, sunset 16:48");
  });
  it("states the time zone in force", () => {
    expect(markdown).toContain("GMT (UTC+0) for the whole of this month");
    const summer = monthMarkdown(pdf("2026/07", "July 2026"), [
      day("2026-07-01", ["10:00:00", "4.0"]),
      day("2026-07-31", ["10:00:00", "4.0"]),
    ]);
    expect(summer).toContain("BST (UTC+1) for the whole of this month");
    const changeover = monthMarkdown(pdf("2026/10", "October 2026"), [
      day("2026-10-01", ["10:00:00", "4.0"]),
      day("2026-10-31", ["10:00:00", "4.0"]),
    ]);
    expect(changeover).toContain("The clocks change during this month");
  });
  it("does not claim an open licence", () => {
    expect(markdown).toContain("Crown Copyright");
    expect(markdown).not.toMatch(/creative commons/i);
  });
});

describe("llmsTxt", () => {
  it("links every month's Markdown file, newest year first", () => {
    const text = llmsTxt([pdf("2025/12", "December 2025"), pdf("2026/01", "January 2026")]);
    expect(text).toContain("- [January 2026](https://port-tides.com/tide-tables/2026/01.md)");
    expect(text.indexOf("## 2026")).toBeLessThan(text.indexOf("## 2025"));
    expect(text).toContain("Data covers December 2025 to January 2026");
  });
});
