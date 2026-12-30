// Tempat dari panel admin Sanity (/admin). Dibaca lewat API publik Sanity, tanpa token.
// Kalau Project ID belum diisi (baris sanity_project_id di tab Profil) atau Sanity lagi error, web tetap jalan pakai Sheet saja.
export const SANITY_DATASET = "production";
export const SANITY_API = "2025-01-01";

const Q = `*[_type == "tempat" && !(_id in path("drafts.**")) && defined(nama)] | order(_createdAt asc){
  _id, nama, negara, kota, kategori, mustVisit, deskripsi, kisaranHarga, linkMaps, videoHighlight, linkFoto,
  "fotoUrl": foto.asset->url
}`;

export function validProjectId(id) {
  return /^[a-z0-9]{6,12}$/.test(String(id || "").trim()) ? String(id).trim() : "";
}

export async function readSanityPlaces(projectId) {
  const id = validProjectId(projectId);
  if (!id) return [];
  try {
    const url = `https://${id}.apicdn.sanity.io/v${SANITY_API}/data/query/${SANITY_DATASET}?query=${encodeURIComponent(Q)}`;
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error(`Sanity ${res.status}`);
    const { result } = await res.json();
    return Array.isArray(result) ? result : [];
  } catch (e) {
    console.error("Sanity tidak bisa dibaca:", e.message);
    return [];
  }
}
