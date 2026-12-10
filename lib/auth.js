import { cookies } from "next/headers";
import crypto from "crypto";

const COOKIE = "jj_admin";

export function adminPassword() {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  return process.env.NODE_ENV === "production" ? null : "admin123";
}

function token(pw) {
  return crypto.createHash("sha256").update("jalan-jalan:" + pw).digest("hex");
}

export async function isAdmin() {
  const pw = adminPassword();
  if (!pw) return false;
  const c = (await cookies()).get(COOKIE)?.value;
  return !!c && c === token(pw);
}

export async function setSession() {
  (await cookies()).set(COOKIE, token(adminPassword()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE);
}
