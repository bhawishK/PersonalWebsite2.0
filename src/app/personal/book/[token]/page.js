import { bookSlot } from "../../actions";
import { excludeGoogleBusySlots } from "../../google-calendar";
import { sortSlots, startTime } from "../../schedule";
import { readSchedule, storageConfigured } from "../../store";
import { Field, FullDate, inputClass, Notice } from "../../ui";

export const metadata = { title: "Book a study session · Bhawish Kumar" };
export const dynamic = "force-dynamic";

const messages = {
  invalid: "Choose a time and enter your name and a valid email address.",
  taken: "That time is no longer available. Choose another if one is open.",
  closed: "This invitation is no longer available.",
  busy: "The timetable changed while you were booking. Please try again.",
  calendarUnavailable: "Calendar availability couldn’t be checked. Please try again shortly.",
};

function BookingPanel({ children }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="px-box bg-paper">
        <header className="space-y-1 border-b-[3px] border-ink bg-mint px-5 py-4 sm:px-6">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Book a study session</h1>
          <p className="text-xl">With Bhawish Kumar · Hong Kong time (UTC+8)</p>
        </header>
        <div className="space-y-5 p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

export default async function BookPage({ params, searchParams }) {
  const { token } = await params;
  const query = await searchParams;
  const now = Date.now();
  const { slots, invites, googleCalendar } = /^[\w-]{32}$/.test(token) && storageConfigured()
    ? await readSchedule()
    : { slots: [], invites: [] };
  const invite = invites.find((item) => item.token === token);
  const booked = invite?.slotId && slots.find((slot) => slot.id === invite.slotId);
  const open = invite && !invite.revoked && !invite.slotId && invite.expiresAt > now;
  const candidates = open ? sortSlots(slots.filter((slot) => (
    slot.kind === "available" && !slot.booking && startTime(slot) > now
  ))) : [];
  let available = [];
  let calendarUnavailable = false;
  try {
    available = await excludeGoogleBusySlots(googleCalendar, candidates);
  } catch {
    calendarUnavailable = true;
  }
  const notice = calendarUnavailable ? messages.calendarUnavailable
    : typeof query.notice === "string" && Object.hasOwn(messages, query.notice) ? messages[query.notice] : null;

  return (
    <BookingPanel>
      {booked ? (
        <div className="space-y-2 border-2 border-ink bg-mint-soft p-4">
          <h2 className="font-display text-2xl font-bold">Booking confirmed</h2>
          <p className="text-xl"><FullDate date={booked.date} /> · {booked.start}–{booked.end}</p>
        </div>
      ) : invite?.cancelled ? (
        <p className="text-xl">This booking was cancelled. Ask Bhawish for a new link to reschedule.</p>
      ) : !open ? (
        <p className="text-xl">This invitation is unavailable. Ask Bhawish for a new booking link.</p>
      ) : (
        <>
          <Notice message={notice} />
          {calendarUnavailable ? null : available.length === 0 ? (
            <p className="text-xl">There are no open study times right now. Check this link again later.</p>
          ) : (
            <form action={bookSlot.bind(null, token)} className="space-y-5">
              <fieldset className="space-y-2">
                <legend className="mb-2 font-display text-xl font-bold">Choose a time</legend>
                {available.map((slot) => (
                  <label key={slot.id} className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 border-2 border-ink bg-white px-3 py-2 has-[:checked]:bg-mint-soft">
                    <input type="radio" name="slot" value={slot.id} required />
                    <span className="grow text-xl"><FullDate date={slot.date} /></span>
                    <span className="font-sans text-base tabular-nums">{slot.start}–{slot.end}</span>
                  </label>
                ))}
              </fieldset>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field title="Your name"><input name="name" autoComplete="name" className={inputClass} maxLength={80} required /></Field>
                <Field title="Email address"><input type="email" name="email" autoComplete="email" className={inputClass} maxLength={254} required /></Field>
              </div>
              <button className="px-btn bg-sun">Confirm booking</button>
            </form>
          )}
        </>
      )}
    </BookingPanel>
  );
}
