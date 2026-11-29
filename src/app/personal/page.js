import Link from "next/link";
import { addSlot, connectGoogleCalendar, createInvite, disconnectGoogleCalendar, login, logout, removeSlot, retryGoogleCalendar, revokeInvite } from "./actions";
import { authConfigured, isAdmin } from "./auth";
import CopyInvite from "./CopyInvite";
import { googleCalendarConfigured } from "./google-calendar";
import MonthCalendar from "./MonthCalendar";
import { addDays, formatPeriod, isDate, scheduleUrl, scheduleView, sortSlots, startTime, today, VIEWS, windowFor } from "./schedule";
import { readSchedule, storageConfigured } from "./store";
import { Field, FullDate, inputClass, Notice, ScheduleBadge } from "./ui";

export const metadata = { title: "Study session admin · Bhawish Kumar" };
export const dynamic = "force-dynamic";

const messages = {
  login: "The password didn’t match.",
  added: "Time added to your timetable.",
  removed: "Time removed from your timetable.",
  overlap: "That time overlaps another entry.",
  past: "Choose a start time in the future.",
  invalidSlot: "Enter a valid date and an end time after the start time.",
  missing: "That item is no longer available to change.",
  inviteCreated: "Invitation created. Copy its link to share it.",
  invalidInvite: "Enter a name or label up to 80 characters.",
  revoked: "Invitation revoked.",
  busy: "The schedule changed while you were editing. Please try again.",
  calendarConfig: "Google Calendar credentials are missing from this deployment.",
  calendarSignIn: "Sign in again, then reconnect Google Calendar.",
  calendarConsent: "Google Calendar authorization was cancelled.",
  calendarConnectFailed: "Google Calendar couldn’t connect. Check your OAuth settings and grant both calendar permissions.",
  calendarAccount: "Disconnect the current Google account before connecting a different one.",
  calendarConnected: "Google Calendar connected.",
  calendarDisconnected: "Google Calendar disconnected.",
  calendarSynced: "Google Calendar is up to date.",
  calendarPending: "Some calendar changes are still pending. Try syncing again or reconnect your Google account.",
};

function SelectionFields({ view, date }) {
  return (
    <>
      <input type="hidden" name="view" value={view} />
      <input type="hidden" name="selectedDate" value={date} />
    </>
  );
}

function Panel({ title, color, children, id }) {
  return (
    <section id={id} tabIndex={id ? -1 : undefined} className="px-box scroll-mt-20 bg-paper">
      <h2 className={`border-b-[3px] border-ink px-4 py-3 font-display text-xl font-bold ${color}`}>{title}</h2>
      <div className="p-4">{children}</div>
    </section>
  );
}

function SlotList({ slots, view, date, now }) {
  if (!slots.length) return <p className="text-lg text-ink-soft">Nothing scheduled.</p>;
  return (
    <ul className="divide-y-2 divide-ink/15">
      {slots.map((slot) => (
        <li key={slot.id} className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2 py-3 first:pt-0 last:pb-0">
          <div className="min-w-0">
            <p className="font-sans text-sm tabular-nums">{slot.start}–{slot.end}</p>
            <p className="break-words text-xl leading-tight">{slot.title}</p>
            {slot.booking && (
              <p className="break-words text-lg leading-tight text-ink-soft">{slot.booking.name} · {slot.booking.email}</p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ScheduleBadge kind={slot.booking ? "booked" : slot.kind} past={startTime(slot) <= now} />
            <form action={removeSlot}>
              <SelectionFields view={view} date={date} />
              <input type="hidden" name="slot" value={slot.id} />
              <button className="px-chip bg-paper hover:bg-coral-soft" aria-label={`${slot.booking ? "Cancel" : "Remove"} ${slot.title}, ${slot.start}`}>
                {slot.booking ? "Cancel booking" : "Remove"}
              </button>
            </form>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Timetable({ view, date, slots, day, now }) {
  const period = windowFor(view, date);
  const grouped = new Map();
  for (const slot of slots) {
    if (view !== "calendar" && (slot.date < period.start || slot.date >= period.end)) continue;
    if (!grouped.has(slot.date)) grouped.set(slot.date, []);
    grouped.get(slot.date).push(slot);
  }
  const days = view === "week"
    ? Array.from({ length: 7 }, (_, index) => addDays(period.start, index))
    : view === "day" ? [date] : [...grouped.keys()];
  return (
    <section className="px-box bg-paper">
      <nav aria-label="Schedule view" className="flex flex-wrap gap-2 border-b-[3px] border-ink bg-azure-soft p-3">
        {Object.entries(VIEWS).map(([key, label]) => (
          <Link
            key={key}
            href={scheduleUrl(key, date)}
            aria-current={view === key ? "page" : undefined}
            className={`px-chip px-3 py-1 text-lg ${view === key ? "bg-ink text-paper" : "bg-paper hover:bg-azure-soft"}`}
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="space-y-4 p-3 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">{formatPeriod(view, date, period)}</h2>
          <nav aria-label="Schedule period" className="flex flex-wrap gap-2">
            {isDate(period.previous) && <Link href={scheduleUrl(view, period.previous)} className="px-chip bg-paper hover:bg-sun-soft">Previous</Link>}
            <Link href={scheduleUrl(view, day)} className="px-chip bg-paper hover:bg-sun-soft">Today</Link>
            {isDate(period.next) && <Link href={scheduleUrl(view, period.next)} className="px-chip bg-paper hover:bg-sun-soft">Next</Link>}
          </nav>
        </div>
        {view === "calendar" ? (
          <MonthCalendar period={period} selectedDate={date} today={day} slotsByDate={grouped} />
        ) : days.length === 0 ? (
          <p className="border-2 border-dashed border-ink/40 px-4 py-6 text-lg text-ink-soft">Nothing scheduled this month.</p>
        ) : (
          <div className={view === "week" ? "grid gap-3 sm:grid-cols-2" : "space-y-3"}>
            {days.map((value) => (
              <section key={value} className="min-w-0 border-2 border-ink bg-white">
                <h3 className={`border-b-2 border-ink px-3 py-2 font-display text-base font-bold ${value === day ? "bg-sun" : "bg-paper-deep"}`}>
                  {view === "day" ? <FullDate date={value} /> : (
                    <Link href={scheduleUrl("day", value)} className="underline decoration-1 underline-offset-2">
                      <FullDate date={value} />
                    </Link>
                  )}
                </h3>
                <div className="p-3"><SlotList slots={grouped.get(value) ?? []} view={view} date={date} now={now} /></div>
              </section>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Availability({ view, date, day, slots, now }) {
  return (
    <Panel id="add-time" title={<FullDate date={date} />} color="bg-mint">
      {view === "calendar" && (
        <div className="mb-4 border-b-2 border-ink/25 pb-4">
          <SlotList slots={slots} view={view} date={date} now={now} />
        </div>
      )}
      {date < day ? (
        <p className="text-lg text-ink-soft">Select today or a future date to add time.</p>
      ) : (
        <form key={date} action={addSlot} className="space-y-3">
          <h3 className="font-display text-lg font-bold">Add time</h3>
          <SelectionFields view={view} date={date} />
          <Field title="Date"><input type="date" name="date" min={day} max="2099-12-31" defaultValue={date} className={inputClass} required /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field title="Start"><input type="time" name="start" className={inputClass} required /></Field>
            <Field title="End"><input type="time" name="end" className={inputClass} required /></Field>
          </div>
          <fieldset className="grid gap-1">
            <legend className="font-display text-base font-bold">Type</legend>
            <label className="flex items-center gap-2 text-lg"><input type="radio" name="kind" value="available" defaultChecked /> Study availability</label>
            <label className="flex items-center gap-2 text-lg"><input type="radio" name="kind" value="private" /> Private block</label>
          </fieldset>
          <Field title="Private block label (optional)"><input name="title" maxLength={80} placeholder="Class, appointment…" className={inputClass} /></Field>
          <button className="px-btn bg-mint-soft">Add to timetable</button>
        </form>
      )}
    </Panel>
  );
}

function Invitations({ invites, view, date, now }) {
  return (
    <Panel id="invitations" title="Invitations" color="bg-bubble-soft">
      <form action={createInvite} className="space-y-3">
        <SelectionFields view={view} date={date} />
        <Field title="Invite label"><input name="label" maxLength={80} className={inputClass} placeholder="Name or group" required /></Field>
        <p className="text-lg leading-tight text-ink-soft">Links can book one session and expire after seven days.</p>
        <button className="px-btn bg-sun">Create link</button>
      </form>
      {invites.length > 0 && (
        <ul className="mt-4 max-h-[32rem] divide-y-2 divide-ink/15 overflow-y-auto border-t-2 border-ink">
          {invites.map((invite) => {
            const status = invite.cancelled ? "Cancelled" : invite.slotId ? "Booked" : invite.revoked ? "Revoked" : invite.expiresAt <= now ? "Expired" : "Active";
            return (
              <li key={invite.token} className="space-y-2 py-3 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="min-w-0 break-words text-xl">{invite.label}</p>
                  <span className={`px-chip ${status === "Active" ? "bg-mint-soft" : "bg-paper-deep"}`}>{status}</span>
                </div>
                {status === "Active" && (
                  <>
                    <CopyInvite path={`/personal/book/${invite.token}`} />
                    <form action={revokeInvite} className="flex flex-wrap items-center justify-between gap-2">
                      <SelectionFields view={view} date={date} />
                      <input type="hidden" name="token" value={invite.token} />
                      <span className="text-base text-ink-soft">Expires {new Intl.DateTimeFormat("en-HK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Hong_Kong" }).format(new Date(invite.expiresAt))}</span>
                      <button className="px-chip bg-paper hover:bg-coral-soft">Revoke</button>
                    </form>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

function GoogleCalendar({ connected, pending, notice, view, date }) {
  const configured = googleCalendarConfigured();
  return (
    <Panel id="google-calendar" title="Google Calendar" color="bg-azure-soft">
      <div className="space-y-3">
        <Notice message={notice} />
        <p className="text-lg leading-tight">
          {connected
            ? "Connected to your primary calendar. New bookings check for conflicts and appear as private events."
            : "Connect your primary calendar to check for scheduling conflicts and add confirmed study sessions."}
        </p>
        {pending > 0 && (
          <p className="text-lg" role="status">{pending} {pending === 1 ? "change is" : "changes are"} waiting to sync.</p>
        )}
        {!configured && <p className="text-lg leading-tight text-ink-soft">Set up Google OAuth in this deployment to connect your calendar.</p>}
        <div className="flex flex-wrap items-center gap-2">
          {configured && (
            <form action={connectGoogleCalendar}>
              <SelectionFields view={view} date={date} />
              <button className="px-btn bg-azure-soft">{connected ? "Reconnect" : "Connect Google Calendar"}</button>
            </form>
          )}
          {connected && pending > 0 && configured && (
            <form action={retryGoogleCalendar}>
              <SelectionFields view={view} date={date} />
              <button className="px-chip bg-paper hover:bg-azure-soft">Retry sync</button>
            </form>
          )}
          {connected && (
            <form action={disconnectGoogleCalendar}>
              <SelectionFields view={view} date={date} />
              <button className="px-chip bg-paper hover:bg-coral-soft">Disconnect</button>
            </form>
          )}
        </div>
        {connected && <p className="text-base leading-tight text-ink-soft">Existing Google events stay in your calendar if you disconnect.</p>}
      </div>
    </Panel>
  );
}

export default async function PersonalPage({ searchParams }) {
  const query = await searchParams;
  const notice = typeof query.notice === "string" && Object.hasOwn(messages, query.notice) ? messages[query.notice] : null;
  const configured = authConfigured() && storageConfigured();
  if (!configured || !(await isAdmin())) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="px-box bg-paper">
          <h1 className="border-b-[3px] border-ink bg-sun px-5 py-4 font-display text-3xl font-bold">Study session admin</h1>
          {configured ? (
            <form action={login} className="space-y-4 p-5">
              <Notice message={notice} />
              <Field title="Admin password"><input type="password" name="password" autoComplete="current-password" maxLength={512} className={inputClass} required /></Field>
              <button className="px-btn bg-sun">Sign in</button>
            </form>
          ) : <p className="p-5 text-xl">Study session scheduling hasn’t been configured yet.</p>}
        </div>
      </div>
    );
  }

  const day = today();
  const date = isDate(query.date) ? query.date : day;
  const view = scheduleView(query.view);
  const { slots, invites, googleCalendar, calendarChanges } = await readSchedule();
  const calendarNotice = typeof query.notice === "string" && query.notice.startsWith("calendar");
  const sortedSlots = sortSlots(slots);
  const now = Date.now();

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      <header className="px-box flex flex-wrap items-center justify-between gap-4 bg-sun p-4 sm:p-6">
        <div>
          <h1 className="font-display text-3xl font-bold sm:text-5xl">Study sessions</h1>
          <p className="mt-1 text-xl leading-tight">Hong Kong time (UTC+8)</p>
        </div>
        <Link className="px-btn bg-paper" href="/personal/resume">Résumé editor</Link>
        <form action={logout}><button className="px-btn bg-paper">Sign out</button></form>
      </header>
      {!calendarNotice && <Notice message={notice} />}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <Timetable view={view} date={date} slots={sortedSlots} day={day} now={now} />
        <aside className="min-w-0 space-y-6">
          <Availability view={view} date={date} day={day} slots={sortedSlots.filter((slot) => slot.date === date)} now={now} />
          <Invitations invites={invites} view={view} date={date} now={now} />
          <GoogleCalendar
            connected={Boolean(googleCalendar)}
            pending={calendarChanges?.length ?? 0}
            notice={calendarNotice ? notice : null}
            view={view}
            date={date}
          />
        </aside>
      </div>
    </div>
  );
}
