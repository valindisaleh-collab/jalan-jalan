import { getData } from "@/lib/sheet";
import { buildMap } from "@/lib/geo";
import PublicView from "./PublicView";

export const dynamic = "force-dynamic";

export default async function Home() {
  const data = await getData();
  const map = await buildMap(data.destinations);
  return <PublicView data={data} map={map} seed={Math.floor(Math.random() * 2 ** 31)} />;
}
