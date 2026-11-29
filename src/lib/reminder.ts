// Weekly check-in reminders that live in the person's own calendar.
// No account, server or push notifications: we only build a calendar file or a Google Calendar link.

export interface ReminderOptions {
  productName: string;
  weekday: number; // 0 = Sunday ... 6 = Saturday
  hour: number; // 0-23, local time
  minute: number;
  weeks: number; // how many weekly reminders
  appUrl: string;
  now?: Date;
}

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** The next time the chosen weekday and time comes round (today counts if it's still ahead). */
export function nextOccurrence(now: Date, weekday: number, hour: number, minute: number): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0, 0);
  let add = (weekday - d.getDay() + 7) % 7;
  if (add === 0 && d.getTime() <= now.getTime()) add = 7;
  d.setDate(d.getDate() + add);
  return d;
}

const pad = (n: number) => String(n).padStart(2, "0");
/** Local "floating" time, e.g. 20261206T210000, so the reminder follows the person's own time zone. */
const local = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
const utc = (d: Date) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
/** Escape text for iCalendar (RFC 5545). */
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

function details(o: ReminderOptions) {
  const start = nextOccurrence(o.now ?? new Date(), o.weekday, o.hour, o.minute);
  const end = new Date(start.getTime() + 15 * 60 * 1000);
  const weeks = Math.max(1, Math.round(o.weeks));
  const title = `Compass check-in: ${o.productName}`;
  const body = `How's ${o.productName} going this week? Open Compass and tap one answer: ${o.appUrl}`;
  return { start, end, weeks, title, body };
}

/** Fold lines longer than 75 octets, as RFC 5545 requires (continuation lines start with a space). */
function fold(line: string): string {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let cur = "", size = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (size + n > (parts.length ? 74 : 75)) { parts.push(cur); cur = ""; size = 0; }
    cur += ch; size += n;
  }
  parts.push(cur);
  return parts.join("\r\n ");
}

export function buildIcs(o: ReminderOptions): string {
  const { start, end, weeks, title, body } = details(o);
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Compass concept prototype//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:compass-${start.getTime()}-${Math.random().toString(36).slice(2, 10)}@compass`,
    `DTSTAMP:${utc(o.now ?? new Date())}`,
    `DTSTART:${local(start)}`,
    `DTEND:${local(end)}`,
    `RRULE:FREQ=WEEKLY;COUNT=${weeks}`,
    `SUMMARY:${esc(title)}`,
    `DESCRIPTION:${esc(body)}`,
    `URL:${o.appUrl}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Time for your Compass check-in", "TRIGGER:PT0M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

export function googleCalendarUrl(o: ReminderOptions): string {
  const { start, end, weeks, title, body } = details(o);
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${local(start)}/${local(end)}`,
    recur: `RRULE:FREQ=WEEKLY;COUNT=${weeks}`,
    details: body,
  });
  try { p.set("ctz", Intl.DateTimeFormat().resolvedOptions().timeZone); } catch { /* optional */ }
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

/** "every Sunday at 9:00 pm" */
export function describe(weekday: number, hour: number, minute: number): string {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `every ${WEEKDAYS[weekday]} at ${h12}:${pad(minute)} ${hour < 12 ? "am" : "pm"}`;
}
