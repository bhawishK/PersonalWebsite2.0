export const TIME_ZONE = "Asia/Hong_Kong";
export const VIEWS = { calendar: "Month calendar", week: "Week", month: "Monthly list", day: "Day list" };

export function scheduleView(value) {
  return typeof value === "string" && Object.hasOwn(VIEWS, value) ? value : "calendar";
}

export function isDate(value) {
  if (typeof value !== "string" || !/^20\d{2}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value;
}

export function today() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: TIME_ZONE }).format(new Date());
}

function iso(date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(value, days) {
  const date = new Date(value);
  date.setUTCDate(date.getUTCDate() + days);
  return iso(date);
}

function monthStart(value, offset) {
  const date = new Date(value);
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return iso(date);
}

function weekStart(date) {
  return addDays(date, -((new Date(date).getUTCDay() + 6) % 7));
}

export function monthDays({ start, end }) {
  const first = weekStart(start);
  const last = addDays(weekStart(addDays(end, -1)), 6);
  const count = (Date.parse(last) - Date.parse(first)) / 86_400_000 + 1;
  return Array.from({ length: count }, (_, index) => addDays(first, index));
}

export function windowFor(view, date) {
  if (view === "calendar" || view === "month") {
    return { start: monthStart(date, 0), end: monthStart(date, 1), previous: monthStart(date, -1), next: monthStart(date, 1) };
  }
  if (view === "day") {
    return { start: date, end: addDays(date, 1), previous: addDays(date, -1), next: addDays(date, 1) };
  }
  const start = weekStart(date);
  const end = addDays(start, 7);
  return { start, end, previous: addDays(start, -7), next: end };
}

export function scheduleUrl(view, date) {
  return `/personal?view=${view}&date=${date}`;
}

export function formatDate(date, options) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options }).format(new Date(date));
}

export function formatPeriod(view, date, { start, end }) {
  const full = { day: "numeric", month: "short", year: "numeric" };
  if (view === "calendar" || view === "month") return formatDate(date, { month: "long", year: "numeric" });
  if (view === "day") return formatDate(date, { ...full, weekday: "long" });
  return `${formatDate(start, { day: "numeric", month: "short" })} – ${formatDate(addDays(end, -1), full)}`;
}

export function startTime(slot) {
  return Date.parse(`${slot.date}T${slot.start}:00+08:00`);
}

export function sortSlots(slots) {
  return [...slots].sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
}
