import { getData, addClick } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(_req, { params }) {
  const { id } = await params;
  const { products } = await getData();
  const p = products.find((x) => x.id === id);
  if (!p) return Response.redirect(new URL("/", _req.url), 302);
  try {
    await addClick(id);
  } catch {}
  return new Response(null, { status: 302, headers: { Location: p.url, "Cache-Control": "no-store" } });
}
