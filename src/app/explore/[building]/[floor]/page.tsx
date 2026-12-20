import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FloorExplorer, FloorExplorerFromUrl } from "@/components/explore/floor-explorer";
import { allFloors, getFloorData } from "@/lib/data";

type Params = PageProps<"/explore/[building]/[floor]">["params"];

export function generateStaticParams() {
  return allFloors();
}

export async function generateMetadata({ params }: PageProps<"/explore/[building]/[floor]">): Promise<Metadata> {
  const { building, floor } = await params;
  const data = await getFloorData(building, floor);
  if (!data) return {};
  return {
    title: `${data.tower.name}, ${data.floorName}`,
    description: `Who is on ${data.floorName.toLowerCase()} of ${data.tower.name} at Grandthum, which units are vacant, and the way from the lifts.`,
  };
}

// The URL is read inside Suspense so moving between floors stays instant: the
// shared shell shows the placeholder, then the floor streams in.
export default function FloorPage({ params }: PageProps<"/explore/[building]/[floor]">) {
  return (
    <Suspense fallback={<FloorPlaceholder />}>
      <Floor params={params} />
    </Suspense>
  );
}

async function Floor({ params }: { params: Params }) {
  const { building, floor } = await params;
  const data = await getFloorData(building, floor);
  if (!data) notFound();

  // The key resets the selection and view when moving to another floor or building.
  const key = `${data.tower.slug}-${data.floor}`;
  return (
    <Suspense key={key} fallback={<FloorExplorer data={data} />}>
      <FloorExplorerFromUrl key={key} data={data} />
    </Suspense>
  );
}

/** Same shape as the loaded page, so nothing jumps when it arrives. */
function FloorPlaceholder() {
  return (
    <div aria-busy="true" aria-label="Loading floor plan">
      <div className="bg-forest">
        <div className="mx-auto h-[300px] max-w-[1376px] px-4 py-7 md:px-8">
          <div className="h-4 w-48 rounded bg-cream/10" />
          <div className="mt-4 h-11 w-96 max-w-full rounded bg-cream/10" />
          <div className="mt-8 h-32 rounded-[20px] border border-forest-2 bg-cream/7" />
        </div>
      </div>
      <div className="mx-auto max-w-[1376px] px-4 pb-18 pt-6 md:px-8">
        <div className="rounded-card border-[1.5px] border-line-strong bg-white p-6">
          <div className="aspect-[1265/630] w-full rounded-[50%] border-3 border-line" />
        </div>
      </div>
    </div>
  );
}
