import { getData } from "@/lib/sheet";
import PublicView from "./PublicView";

export const revalidate = 60;

export default async function Home() {
  const data = await getData();
  return <PublicView data={data} />;
}
