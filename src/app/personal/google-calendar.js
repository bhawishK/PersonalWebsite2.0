import "server-only";

import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { startTime, TIME_ZONE } from "./schedule";

const api = "https://www.googleapis.com/calendar/v3";
const callbackPath = "/personal/google-calendar/callback";
const calendarScopes = [
  "https://www.googleapis.com/auth/calendar.events.freebusy",
  "https://www.googleapis.com/auth/calendar.events.owned",
];

export const googleOAuthCookie = {
  name: "personal_google_oauth",
  path: callbackPath,
  maxAge: 600,
};

function settings() {
  const clientId = process.env.GOOGLE_CALENDAR_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CALENDAR_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_CALENDAR_REDIRECT_URI;
  const key = process.env.GOOGLE_CALENDAR_TOKEN_KEY;
  if (!clientId || !clientSecret || !/^[\da-f]{64}$/i.test(key ?? "") || !URL.canParse(redirectUri)) return null;
  const url = new URL(redirectUri);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.pathname !== callbackPath || url.search || url.hash || url.username || url.password ||
      !(url.protocol === "https:" || (local && url.protocol === "http:"))) return null;
  return { clientId, clientSecret, redirectUri, key: Buffer.from(key, "hex"), secure: url.protocol === "https:" };
}

export function googleCalendarConfigured() {
  return Boolean(settings());
}

export function startGoogleConsent() {
  const config = settings();
  if (!config) throw new Error("Google Calendar is not configured");
  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    scope: ["openid", ...calendarScopes].join(" "),
    access_type: "offline",
    prompt: "consent select_account",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
  });
  const expires = Date.now() + googleOAuthCookie.maxAge * 1000;
  const transaction = seal(`${state}.${verifier}.${expires}`, config.key, "google-consent");
  return { url: url.href, transaction, secure: config.secure };
}

function seal(value, key, context) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from(context));
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString("base64url")).join(".");
}

function unseal(value, key, context) {
  const [iv, tag, encrypted] = value.split(".").map((part) => Buffer.from(part, "base64url"));
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAAD(Buffer.from(context));
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}

async function googleRequest(url, options) {
  return fetch(url, { ...options, cache: "no-store", signal: AbortSignal.timeout(5000) });
}

async function exchangeToken(config, parameters) {
  const response = await googleRequest("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      ...parameters,
      client_id: config.clientId,
      client_secret: config.clientSecret,
    }),
  });
  if (!response.ok) throw new Error("Google authorization failed");
  const tokens = await response.json();
  if (!tokens.access_token) throw new Error("Google did not return an access token");
  return tokens;
}

export async function finishGoogleConsent({ code, state, transaction }) {
  const config = settings();
  if (!config || !code || !state || !transaction) throw new Error("Missing Google consent data");
  const [expected, verifier, expires] = unseal(transaction, config.key, "google-consent").split(".");
  if (state !== expected || Number(expires) <= Date.now()) throw new Error("Invalid Google consent state");
  const tokens = await exchangeToken(config, {
    grant_type: "authorization_code",
    code,
    redirect_uri: config.redirectUri,
    code_verifier: verifier,
  });
  const granted = new Set(tokens.scope?.split(" "));
  if (!tokens.refresh_token || !calendarScopes.every((scope) => granted.has(scope))) {
    throw new Error("Google Calendar permissions were not granted");
  }
  const response = await googleRequest("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  });
  if (!response.ok) throw new Error("Google account could not be identified");
  const { sub } = await response.json();
  if (typeof sub !== "string" || !sub) throw new Error("Google account could not be identified");
  return {
    account: sub,
    credentials: seal(tokens.refresh_token, config.key, `google-calendar:${sub}`),
  };
}

let access;

async function accessToken(connection) {
  if (access?.credentials === connection.credentials && access.expiresAt > Date.now()) return access.token;
  const config = settings();
  if (!config) throw new Error("Google Calendar is not configured");
  const tokens = await exchangeToken(config, {
    grant_type: "refresh_token",
    refresh_token: unseal(connection.credentials, config.key, `google-calendar:${connection.account}`),
  });
  access = {
    credentials: connection.credentials,
    token: tokens.access_token,
    expiresAt: Date.now() + Math.max(0, (tokens.expires_in ?? 0) - 60) * 1000,
  };
  return access.token;
}

async function calendarRequest(connection, path, method, data) {
  const token = await accessToken(connection);
  const response = await googleRequest(`${api}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : undefined,
  });
  if (response.status === 401 && access?.token === token) access = undefined;
  return response;
}

function endTime(slot) {
  return startTime({ ...slot, start: slot.end });
}

export async function excludeGoogleBusySlots(connection, slots) {
  if (!connection || !slots.length) return slots;
  const timeMin = new Date(Math.min(...slots.map(startTime))).toISOString();
  const timeMax = new Date(Math.max(...slots.map(endTime))).toISOString();
  const response = await calendarRequest(connection, "/freeBusy", "POST", {
    timeMin, timeMax, timeZone: TIME_ZONE, items: [{ id: "primary" }],
  });
  if (!response.ok) throw new Error("Google Calendar availability could not be checked");
  const { calendars } = await response.json();
  const [calendar] = Object.values(calendars ?? {});
  if (!calendar || calendar.errors?.length || !Array.isArray(calendar.busy)) {
    throw new Error("Google Calendar did not return availability");
  }
  const busy = calendar.busy.map(({ start, end }) => [Date.parse(start), Date.parse(end)]);
  if (busy.some(([start, end]) => !Number.isFinite(start) || !Number.isFinite(end) || start >= end)) {
    throw new Error("Google Calendar returned invalid availability");
  }
  return slots.filter((slot) => {
    const start = startTime(slot);
    const end = endTime(slot);
    return !busy.some(([from, to]) => start < to && end > from);
  });
}

export async function applyGoogleEventChange(connection, change) {
  // Stable Google event IDs make repeat delivery safe.
  const id = change.slotId.replaceAll("-", "");
  if (change.kind === "delete") {
    const response = await calendarRequest(connection, `/calendars/primary/events/${id}?sendUpdates=none`, "DELETE");
    if (!response.ok && response.status !== 404 && response.status !== 410) {
      throw new Error("Google Calendar event could not be removed");
    }
    return;
  }
  const response = await calendarRequest(connection, "/calendars/primary/events?sendUpdates=none", "POST", {
    id,
    summary: "Study session",
    start: { dateTime: new Date(startTime(change)).toISOString(), timeZone: TIME_ZONE },
    end: { dateTime: new Date(endTime(change)).toISOString(), timeZone: TIME_ZONE },
    visibility: "private",
  });
  if (!response.ok && response.status !== 409) throw new Error("Google Calendar event could not be created");
}
