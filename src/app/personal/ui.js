import { formatDate } from "./schedule";

export const inputClass = "w-full min-w-0 border-2 border-ink bg-white px-3 py-2 font-sans text-base text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azure";

export function Field({ title, children }) {
  return <label className="grid min-w-0 gap-1.5 font-display text-base font-bold">{title}{children}</label>;
}

export function ScheduleBadge({ kind, past = false }) {
  const [label, background] = {
    booked: ["Booked", "bg-grape-soft"],
    private: ["Private", "bg-paper-deep"],
    available: [past ? "Elapsed" : "Open", past ? "bg-paper-deep" : "bg-mint-soft"],
  }[kind];
  return <span className={`px-chip whitespace-nowrap ${background}`}>{label}</span>;
}

export function FullDate({ date }) {
  return <time dateTime={date}>{formatDate(date, { weekday: "long", day: "numeric", month: "long" })}</time>;
}

export function Notice({ message }) {
  if (!message) return null;
  return <p role="status" className="border-2 border-ink bg-sun-soft px-4 py-2 text-lg">{message}</p>;
}
