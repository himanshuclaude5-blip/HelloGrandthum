import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { getExploreData } from "@/lib/data";

export async function generateStaticParams() {
  const { buildings } = await getExploreData();
  return buildings.map((b) => ({ building: b.slug }));
}

/** /explore/it-tower-2 opens the building's first floor with listings. */
export default function BuildingPage({ params }: PageProps<"/explore/[building]">) {
  return (
    <Suspense>
      <GoToFloor params={params} />
    </Suspense>
  );
}

async function GoToFloor({ params }: { params: PageProps<"/explore/[building]">["params"] }): Promise<never> {
  const { building } = await params;
  const { buildings } = await getExploreData();
  const b = buildings.find((x) => x.slug === building);
  if (!b) notFound();
  return redirect(b.href);
}
