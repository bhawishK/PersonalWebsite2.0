import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "personal_admin";
const lifetime = 8 * 60 * 60;

export function authConfigured() {
  return (process.env.PERSONAL_ADMIN_PASSWORD?.length ?? 0) >= 24;
}

function equal(a, b) {
  const hash = (value) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

function signature(payload) {
  return createHmac("sha256", process.env.PERSONAL_ADMIN_PASSWORD)
    .update(`personal-admin:${payload}`)
    .digest("base64url");
}

export async function isAdmin() {
  if (!authConfigured()) return false;
  const value = (await cookies()).get(cookieName)?.value ?? "";
  const [expires, nonce, mac, extra] = value.split(".");
  return Boolean(!extra && nonce && mac && Number(expires) > Date.now() && equal(mac, signature(`${expires}.${nonce}`)));
}

export async function signIn(password) {
  if (!authConfigured() || typeof password !== "string" || password.length > 512) return false;
  if (!equal(password, process.env.PERSONAL_ADMIN_PASSWORD)) return false;
  const payload = `${Date.now() + lifetime * 1000}.${randomBytes(18).toString("base64url")}`;
  (await cookies()).set(cookieName, `${payload}.${signature(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: lifetime,
    path: "/personal",
  });
  return true;
}

export async function clearSession() {
  (await cookies()).set(cookieName, "", { path: "/personal", maxAge: 0 });
}
