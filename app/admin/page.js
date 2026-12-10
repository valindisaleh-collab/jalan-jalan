import { isAdmin } from "@/lib/auth";
import { getData, getClicks, storageMode } from "@/lib/store";
import Login from "./Login";
import AdminPanel from "./AdminPanel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) return <Login />;
  const [data, clicks] = await Promise.all([getData(), getClicks()]);
  const warn = storageMode() === "file" && process.env.VERCEL;
  return <AdminPanel data={data} clicks={clicks} warn={!!warn} />;
}
