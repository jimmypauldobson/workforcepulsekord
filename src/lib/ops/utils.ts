import type { Entry, Location, Settings } from "./types";
export const londonDay = (value: string | Date) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
export const clockTime = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/London",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(value))
    : "—";
export const prettyDate = (
  value: string,
  options: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" },
) =>
  new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "Europe/London" }).format(
    new Date(value + "T12:00:00Z"),
  );
export const shiftDay = (day: string, amount: number) => {
  const d = new Date(day + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + amount);
  return londonDay(d);
};
export const monday = (day: string) => {
  const d = new Date(day + "T12:00:00Z");
  return shiftDay(day, -((d.getUTCDay() + 6) % 7));
};
export const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((v) => v[0])
    .join("");
export const minutesBetween = (a: string, b: string) =>
  Math.max(0, (new Date(b).getTime() - new Date(a).getTime()) / 60000);
export const duration = (mins: number) =>
  mins < 60 ? `${Math.round(mins)} min` : `${Math.floor(mins / 60)}h ${Math.round(mins % 60)}m`;
export const age = (a: string, now: string) => {
  const m = minutesBetween(a, now);
  return m < 1
    ? "Just now"
    : m < 60
      ? `${Math.floor(m)} min ago`
      : `${Math.floor(m / 60)}h ${Math.floor(m % 60)}m ago`;
};
export const late = (entry: Entry, loc: Location | undefined, grace: number) => {
  if (!loc) return false;
  const t = clockTime(entry.clock_in_at).split(":").map(Number);
  const s = loc.start_time.split(":").map(Number);
  return (t[0] ?? 0) * 60 + (t[1] ?? 0) > (s[0] ?? 0) * 60 + (s[1] ?? 0) + grace;
};
export function dayHours(entries: Entry[], settings: Settings, now: string) {
  const gross = entries
    .filter((e) => !e.voided)
    .reduce((s, e) => s + minutesBetween(e.clock_in_at, e.clock_out_at ?? now), 0);
  const deducted = gross > settings.break_after_hours * 60 ? settings.break_minutes : 0;
  return { gross, deducted, net: Math.max(0, gross - deducted) };
}
export const distance = (lat: number, lng: number, loc: Location) => {
  if (loc.lat === null || loc.lng === null) return Infinity;
  const rad = (v: number) => (v * Math.PI) / 180;
  return (
    6371000 *
    2 *
    Math.asin(
      Math.sqrt(
        Math.min(
          1,
          Math.sin(rad(loc.lat - lat) / 2) ** 2 +
            Math.cos(rad(lat)) * Math.cos(rad(loc.lat)) * Math.sin(rad(loc.lng - lng) / 2) ** 2,
        ),
      ),
    )
  );
};
export const roleLabel = (role: string) =>
  ({ site: "Site operative", ganger: "Ganger", yard: "Yard team", admin: "Admin" })[role] ?? role;
export function londonInput(value: string) {
  return `${londonDay(value)}T${clockTime(value)}`;
}
export function fromLondonInput(value: string) {
  const guessed = new Date(value + "Z");
  const london = clockTime(guessed.toISOString());
  const supplied = value.slice(11, 16);
  const [h, m] = supplied.split(":").map(Number);
  const [lh, lm] = london.split(":").map(Number);
  const offset = (lh ?? 0) * 60 + (lm ?? 0) - ((h ?? 0) * 60 + (m ?? 0));
  guessed.setUTCMinutes(guessed.getUTCMinutes() - offset);
  return guessed.toISOString();
}
export function csvDownload(name: string, rows: (string | number)[][]) {
  const text = rows
    .map((row) => row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(","))
    .join("\r\n");
  const url = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
