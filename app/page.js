import { getData } from "@/lib/sheet";
import PublicView from "./PublicView";

export const dynamic = "force-dynamic";

export default async function Home() {
  const data = await getData();
  return <PublicView data={data} />;
}
