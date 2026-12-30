import { getData } from "@/lib/sheet";
import Studio from "./Studio";

export const dynamic = "force-dynamic";
export { metadata, viewport } from "next-sanity/studio";

export default async function AdminPage() {
  const { profile } = await getData();
  if (!profile.sanityProjectId) {
    return (
      <main style={{ maxWidth: 560, margin: "80px auto", padding: "0 20px", fontFamily: "system-ui, sans-serif", lineHeight: 1.6 }}>
        <h1 style={{ fontSize: 24 }}>Panel admin belum disambungkan</h1>
        <p>Isi Project ID Sanity di tab <b>Profil</b> Google Sheet, baris <code>sanity_project_id</code>. Setelah itu buka halaman ini lagi.</p>
      </main>
    );
  }
  return <Studio projectId={profile.sanityProjectId} />;
}
