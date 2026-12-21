import { notFound } from "next/navigation";
import { getData } from "@/lib/sheet";
import { allCountries } from "@/lib/geo";
import PublicView from "../PublicView";
import { TABS } from "@/lib/tabs";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { section } = await params;
  const t = TABS.find((x) => x.slug === section);
  return t ? { title: t.title } : {};
}

export default async function Section({ params, searchParams }) {
  const { section } = await params;
  const sp = await searchParams;
  const t = TABS.find((x) => x.slug === section);
  if (!t) notFound();
  const data = await getData();
  const initialNav = sp.negara ? { country: sp.negara, city: sp.kota } : sp.trip ? { trip: sp.trip } : {};
  const world = t.key === "mymap" ? allCountries() : null;
  return <PublicView data={data} map={{ countryCount: 0 }} world={world} page={t.key} initialNav={initialNav} />;
}
