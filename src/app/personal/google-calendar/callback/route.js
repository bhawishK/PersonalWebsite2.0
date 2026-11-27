import { NextResponse } from "next/server";
import { isAdmin } from "../../auth";
import { finishGoogleConsent, googleOAuthCookie } from "../../google-calendar";
import { changeSchedule, storageConfigured } from "../../store";

export async function GET(request) {
  function back(notice) {
    const dashboard = request.nextUrl.clone();
    dashboard.pathname = "/personal";
    dashboard.search = new URLSearchParams({ notice });
    dashboard.hash = "google-calendar";
    const response = NextResponse.redirect(dashboard);
    response.headers.set("Cache-Control", "no-store");
    response.headers.set("Referrer-Policy", "no-referrer");
    response.cookies.set(googleOAuthCookie.name, "", { path: googleOAuthCookie.path, maxAge: 0 });
    return response;
  }

  if (!(await isAdmin()) || !storageConfigured()) return back("calendarSignIn");
  const params = request.nextUrl.searchParams;
  if (params.has("error")) return back("calendarConsent");
  try {
    const connection = await finishGoogleConsent({
      code: params.get("code"),
      state: params.get("state"),
      transaction: request.cookies.get(googleOAuthCookie.name)?.value,
    });
    const error = await changeSchedule((schedule) => {
      if (schedule.googleCalendar && schedule.googleCalendar.account !== connection.account) return "calendarAccount";
      schedule.googleCalendar = connection;
    });
    return back(error ?? "calendarConnected");
  } catch {
    return back("calendarConnectFailed");
  }
}
