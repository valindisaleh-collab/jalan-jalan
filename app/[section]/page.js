import { notFound, redirect } from "next/navigation";
import { getData } from "@/lib/sheet";
import { allCountries } from "@/lib/geo";
import { locatePlaces } from "@/lib/locate";
import PublicView from "../PublicView";
import { TABS } from "@/lib/tabs";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { section } = await params;
  const t = TABS.find((x) => x.slug === section);
  return t ? { title: t.title.replace("{by}", "Aldo") } : {};
}

export default async function Section({ params, searchParams }) {
  const { section } = await params;
  const sp = await searchParams;
  const t = TABS.find((x) => x.slug === section);
  if (!t) notFound();
  // Kode preview & webhook tidak ikut dikirim ke browser
  const { previewCode, formWebhook, ...data } = await getData({ withSecrets: true }); // eslint-disable-line no-unused-vars
  // ?preview=<kode_preview> = lihat halaman yang masih ditahan (Coming soon / Sembunyi) sebelum dibuka
  const preview = !!previewCode && sp.preview === previewCode;
  if (preview) data.profile = { ...data.profile, sections: {} };
  if (data.profile.sections?.[t.key] === "hidden") redirect("/");
  const initialNav = sp.negara
    ? { country: sp.negara, city: sp.kota, cat: sp.filter, must: sp.must === "1", price: sp.harga, sort: sp.urut }
    : sp.trip ? { trip: sp.trip } : sp.must === "1" ? { must: true } : {};
  if (t.key === "places") data.destinations = await locatePlaces(data.destinations);
  const world = t.key === "mymap" ? allCountries() : null;
  return <PublicView data={data} map={{ countryCount: 0 }} world={world} page={t.key} initialNav={initialNav} from={typeof sp.dari === "string" ? sp.dari : ""} />;
}
