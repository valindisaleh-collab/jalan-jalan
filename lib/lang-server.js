import { cookies } from "next/headers";

// Bahasa dari cookie "lang" (diset tombol ID/EN). Default: Indonesia.
export async function getLang() {
  const c = (await cookies()).get("lang")?.value;
  return c === "en" ? "en" : "id";
}
