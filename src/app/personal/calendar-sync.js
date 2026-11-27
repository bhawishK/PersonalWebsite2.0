import "server-only";

import { randomUUID } from "node:crypto";
import { applyGoogleEventChange } from "./google-calendar";
import { changeSchedule, readSchedule } from "./store";

export function queueCalendarChange(schedule, slot, kind) {
  const account = slot.booking?.googleCalendarAccount;
  if (!account || account !== schedule.googleCalendar?.account) return;
  schedule.calendarChanges ??= [];
  const pending = schedule.calendarChanges.find((change) => change.slotId === slot.id);
  if (pending) {
    pending.kind = kind;
  } else {
    const { id: slotId, date, start, end } = slot;
    schedule.calendarChanges.push({ slotId, date, start, end, account, kind });
  }
}

async function deliver(slotId) {
  const claim = randomUUID();
  let change;
  let connection;
  const result = await changeSchedule((schedule) => {
    const pending = schedule.calendarChanges?.find((entry) => entry.slotId === slotId);
    if (!pending) return "done";
    if (pending.claimUntil > Date.now() || pending.account !== schedule.googleCalendar?.account) return "pending";
    pending.claim = claim;
    pending.claimUntil = Date.now() + 30_000;
    change = { ...pending };
    connection = schedule.googleCalendar;
  });
  if (result) return result;

  let delivered = false;
  try {
    await applyGoogleEventChange(connection, change);
    delivered = true;
  } catch {
    // Keep the change for retry while the booking stays confirmed locally.
  }

  let replaced = false;
  const release = await changeSchedule((schedule) => {
    const changes = schedule.calendarChanges;
    const index = changes?.findIndex((entry) => entry.slotId === slotId && entry.claim === claim) ?? -1;
    if (index < 0) return "pending";
    replaced = changes[index].kind !== change.kind;
    if (delivered && !replaced) {
      changes.splice(index, 1);
    } else {
      delete changes[index].claim;
      delete changes[index].claimUntil;
    }
  });
  if (release) return "pending";
  if (replaced) return "changed";
  return delivered ? "done" : "pending";
}

export async function syncCalendarChange(slotId) {
  try {
    const result = await deliver(slotId);
    return result === "changed" ? await deliver(slotId) : result;
  } catch {
    return "pending";
  }
}

export async function retryCalendarChanges() {
  const { calendarChanges = [] } = await readSchedule();
  // Limit the work in one request. Pending changes remain available for another retry.
  for (let index = 0; index < Math.min(calendarChanges.length, 10); index += 3) {
    await Promise.all(calendarChanges.slice(index, Math.min(index + 3, 10)).map(({ slotId }) => syncCalendarChange(slotId)));
  }
  return (await readSchedule()).calendarChanges?.length ?? 0;
}
