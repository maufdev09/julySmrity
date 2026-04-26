import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const cookieName = "july_admin";

export function getSessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || "local-development-session";
}

export function isAdmin() {
  return cookies().get(cookieName)?.value === getSessionSecret();
}

export function requireAdmin() {
  if (!isAdmin()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}

export function setAdminCookie(response: NextResponse) {
  response.cookies.set(cookieName, getSessionSecret(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8
  });
}

export function clearAdminCookie(response: NextResponse) {
  response.cookies.delete(cookieName);
}

export function requestIsAdmin(request: NextRequest) {
  return request.cookies.get(cookieName)?.value === getSessionSecret();
}
