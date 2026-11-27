import Link from "next/link";
import { formatDate, isDate, monthDays, scheduleUrl } from "./schedule";

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const dateLabel = { weekday: "long", day: "numeric", month: "long", year: "numeric" };

export default function MonthCalendar({ period, selectedDate, today, slotsByDate }) {
  return (
    <div className="overflow-hidden border-2 border-ink" aria-label="Monthly calendar">
      <div className="grid grid-cols-7 border-b-2 border-ink bg-azure-soft text-center font-display text-sm font-bold sm:text-base">
        {weekdays.map((day) => <div key={day} className="px-0.5 py-2" aria-label={day}>{day.slice(0, 3)}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-px bg-ink/25">
        {monthDays(period).map((date) => {
          const selected = date === selectedDate;
          const current = date === today;
          const outside = date < period.start || date >= period.end;
          const slots = slotsByDate.get(date) ?? [];
          if (!isDate(date)) return <div key={date} className="bg-paper-deep" />;
          return (
            <Link
              key={date}
              href={`${scheduleUrl("calendar", date)}#add-time`}
              prefetch={false}
              aria-current={selected ? "date" : undefined}
              aria-label={`${formatDate(date, dateLabel)}${current ? ", today" : ""}, ${slots.length} ${slots.length === 1 ? "entry" : "entries"}`}
              className={`relative flex min-h-14 min-w-0 flex-col items-start gap-1 p-1 text-ink hover:bg-azure-soft focus-visible:z-10 focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-ink sm:min-h-24 sm:p-1.5 ${selected ? "bg-sun-soft ring-2 ring-inset ring-ink" : outside ? "bg-paper-deep text-ink-soft" : "bg-white"}`}
            >
              <time dateTime={date} className={`grid h-6 min-w-6 place-items-center font-display text-base font-bold ${current ? "bg-ink text-paper" : ""}`}>
                {Number(date.slice(-2))}
              </time>
              {slots.slice(0, 2).map((slot) => (
                <span
                  key={slot.id}
                  className={`hidden w-full truncate border-l-2 border-ink px-1 text-sm leading-tight sm:block ${slot.booking ? "bg-grape-soft" : slot.kind === "private" ? "bg-paper-deep" : "bg-mint-soft"}`}
                >
                  {slot.start} {slot.title}
                </span>
              ))}
              {slots.length > 0 && <span className="px-0.5 font-term text-sm leading-none text-ink-soft sm:hidden">{slots.length} {slots.length === 1 ? "item" : "items"}</span>}
              {slots.length > 2 && <span className="hidden px-0.5 text-sm leading-none text-ink-soft sm:block">+{slots.length - 2} more</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
