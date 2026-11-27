"use server";

import { randomBytes, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { clearSession, isAdmin, signIn } from "./auth";
import { queueCalendarChange, retryCalendarChanges, syncCalendarChange } from "./calendar-sync";
import { excludeGoogleBusySlots, googleCalendarConfigured, googleOAuthCookie, startGoogleConsent } from "./google-calendar";
import { isDate, scheduleUrl, scheduleView, startTime, today } from "./schedule";
import { changeSchedule, storageConfigured } from "./store";

function text(form, key) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function choices(form) {
  const date = text(form, "selectedDate");
  return {
    date: isDate(date) ? date : today(),
    view: scheduleView(text(form, "view")),
  };
}

function returnToDashboard(form, notice, date, section) {
  const selection = choices(form);
  redirect(`${scheduleUrl(selection.view, date ?? selection.date)}&notice=${notice}${section ? `#${section}` : ""}`);
}

async function requireAdmin() {
  if (!(await isAdmin()) || !storageConfigured()) redirect("/personal");
}

export async function login(form) {
  if (!storageConfigured()) redirect("/personal");
  const password = form.get("password");
  if (!(await signIn(password))) redirect("/personal?notice=login");
  redirect("/personal");
}

export async function logout() {
  await clearSession();
  redirect("/personal");
}

export async function connectGoogleCalendar(form) {
  await requireAdmin();
  if (!googleCalendarConfigured()) returnToDashboard(form, "calendarConfig", undefined, "google-calendar");
  const consent = startGoogleConsent();
  (await cookies()).set(googleOAuthCookie.name, consent.transaction, {
    path: googleOAuthCookie.path,
    maxAge: googleOAuthCookie.maxAge,
    httpOnly: true,
    secure: consent.secure,
    sameSite: "lax",
  });
  redirect(consent.url);
}

export async function disconnectGoogleCalendar(form) {
  await requireAdmin();
  const error = await changeSchedule((schedule) => {
    if (schedule.calendarChanges?.length) return "calendarPending";
    delete schedule.googleCalendar;
  });
  returnToDashboard(form, error ?? "calendarDisconnected", undefined, "google-calendar");
}

export async function retryGoogleCalendar(form) {
  await requireAdmin();
  const remaining = await retryCalendarChanges();
  returnToDashboard(form, remaining ? "calendarPending" : "calendarSynced", undefined, "google-calendar");
}

export async function addSlot(form) {
  await requireAdmin();
  const date = text(form, "date");
  const start = text(form, "start");
  const end = text(form, "end");
  const kind = text(form, "kind");
  const title = kind === "private" ? text(form, "title") : "Study session";
  const time = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  if (!isDate(date) || !time.test(start) || !time.test(end) || start >= end ||
      !["available", "private"].includes(kind) || title.length > 80) {
    returnToDashboard(form, "invalidSlot");
  }
  const slot = { id: randomUUID(), date, start, end, kind, title: title || "Busy", booking: null };
  const error = await changeSchedule(({ slots }) => {
    if (startTime(slot) <= Date.now()) return "past";
    if (slots.some((s) => s.date === date && s.start < end && s.end > start)) return "overlap";
    slots.push(slot);
  });
  returnToDashboard(form, error ?? "added", date);
}

export async function removeSlot(form) {
  await requireAdmin();
  const id = text(form, "slot");
  const error = await changeSchedule((schedule) => {
    const { slots, invites } = schedule;
    const index = slots.findIndex((slot) => slot.id === id);
    if (index < 0) return "missing";
    const [slot] = slots.splice(index, 1);
    if (slot.booking) {
      const invite = invites.find((item) => item.token === slot.booking.token);
      if (invite) invite.cancelled = true;
      queueCalendarChange(schedule, slot, "delete");
    }
  });
  if (!error) await syncCalendarChange(id);
  returnToDashboard(form, error ?? "removed");
}

export async function createInvite(form) {
  await requireAdmin();
  const label = text(form, "label");
  if (!label || label.length > 80) returnToDashboard(form, "invalidInvite", undefined, "invitations");
  const token = randomBytes(24).toString("base64url");
  const error = await changeSchedule(({ invites }) => {
    invites.unshift({ token, label, expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, slotId: null, revoked: false });
  });
  returnToDashboard(form, error ?? "inviteCreated", undefined, "invitations");
}

export async function revokeInvite(form) {
  await requireAdmin();
  const token = text(form, "token");
  const error = await changeSchedule(({ invites }) => {
    const invite = invites.find((item) => item.token === token);
    if (!invite || invite.slotId || invite.revoked) return "missing";
    invite.revoked = true;
  });
  returnToDashboard(form, error ?? "revoked", undefined, "invitations");
}

export async function bookSlot(token, form) {
  if (!/^[\w-]{32}$/.test(token) || !storageConfigured()) redirect("/personal/book/invalid");
  const name = text(form, "name");
  const email = text(form, "email");
  const slotId = text(form, "slot");
  const url = `/personal/book/${token}`;
  if (!name || name.length > 80 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !slotId) {
    redirect(`${url}?notice=invalid`);
  }
  const error = await changeSchedule(async (schedule) => {
    const { slots, invites, googleCalendar } = schedule;
    const invite = invites.find((item) => item.token === token);
    if (!invite || invite.revoked || invite.slotId || invite.expiresAt <= Date.now()) return "closed";
    const slot = slots.find((item) => item.id === slotId);
    if (!slot || slot.kind !== "available" || slot.booking || startTime(slot) <= Date.now()) return "taken";
    try {
      if (!(await excludeGoogleBusySlots(googleCalendar, [slot])).length) return "taken";
    } catch {
      return "calendarUnavailable";
    }
    if (invite.expiresAt <= Date.now()) return "closed";
    if (startTime(slot) <= Date.now()) return "taken";
    slot.booking = { token, name, email };
    if (googleCalendar) slot.booking.googleCalendarAccount = googleCalendar.account;
    invite.slotId = slot.id;
    queueCalendarChange(schedule, slot, "create");
  });
  if (!error) await syncCalendarChange(slotId);
  redirect(error ? `${url}?notice=${error}` : url);
}
