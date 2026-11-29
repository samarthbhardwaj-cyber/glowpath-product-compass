import { describe as group, expect, it } from "vitest";
import { buildIcs, describe, googleCalendarUrl, nextOccurrence } from "@/lib/reminder";

// Wednesday 2 December 2026, 10:00 local time
const now = new Date(2026, 11, 2, 10, 0, 0);
const base = { productName: "20% Urea Foot Roll On", weekday: 0, hour: 21, minute: 0, weeks: 12, appUrl: "https://example.app", now };

group("weekly reminder", () => {
  it("finds the next chosen weekday", () => {
    const sun = nextOccurrence(now, 0, 21, 0);
    expect([sun.getDay(), sun.getDate(), sun.getHours()]).toEqual([0, 6, 21]);
  });
  it("uses today if the time is still ahead, next week if it has passed", () => {
    expect(nextOccurrence(now, 3, 21, 0).getDate()).toBe(2);
    expect(nextOccurrence(now, 3, 9, 0).getDate()).toBe(9);
  });
  it("builds a valid weekly calendar event", () => {
    const ics = buildIcs(base);
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.trimEnd().endsWith("END:VCALENDAR")).toBe(true);
    expect(ics).toContain("DTSTART:20261206T210000");
    expect(ics).toContain("DTEND:20261206T211500");
    expect(ics).toContain("RRULE:FREQ=WEEKLY;COUNT=12");
    expect(ics).toContain("BEGIN:VALARM");
    expect(ics.split("\r\n").every((l) => !l.includes("\n"))).toBe(true);
  });
  it("folds long lines to 75 octets and unfolds back to the original", () => {
    const ics = buildIcs({ ...base, productName: "5-in-1 Magnesium Gummies with Glycinate & Vitamin D3" });
    const enc = new TextEncoder();
    expect(ics.split("\r\n").every((l) => enc.encode(l).length <= 75)).toBe(true);
    const unfolded = ics.replace(/\r\n /g, "");
    expect(unfolded).toContain("SUMMARY:Compass check-in: 5-in-1 Magnesium Gummies with Glycinate & Vitamin D3");
  });
  it("escapes commas and semicolons in text", () => {
    const ics = buildIcs({ ...base, productName: "Gummies, D3; extra" });
    expect(ics).toContain("SUMMARY:Compass check-in: Gummies\\, D3\\; extra");
  });
  it("builds a Google Calendar link with the same schedule", () => {
    const u = new URL(googleCalendarUrl(base));
    expect(u.hostname).toBe("calendar.google.com");
    expect(u.searchParams.get("dates")).toBe("20261206T210000/20261206T211500");
    expect(u.searchParams.get("recur")).toBe("RRULE:FREQ=WEEKLY;COUNT=12");
  });
  it("describes the schedule in plain words", () => {
    expect(describe(0, 21, 0)).toBe("every Sunday at 9:00 pm");
    expect(describe(1, 0, 30)).toBe("every Monday at 12:30 am");
    expect(describe(6, 12, 5)).toBe("every Saturday at 12:05 pm");
  });
});
