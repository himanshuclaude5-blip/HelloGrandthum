import { Hero } from "@/components/home/hero";
import { Offices } from "@/components/home/offices";
import { Retail } from "@/components/home/retail";
import { Happening } from "@/components/home/happening";
import { EventsOffers } from "@/components/home/events-offers";
import { Jobs } from "@/components/home/jobs";
import { SpacesPromo } from "@/components/home/spaces-promo";
import { getClaimList, getHomeData } from "@/lib/data";

export default async function HomePage() {
  const [data, claimList] = await Promise.all([getHomeData(), getClaimList()]);

  return (
    <>
      <Hero stats={data.stats} towers={data.towers} categories={data.categories} />
      <Offices offices={data.offices} />
      <Retail shops={data.shops} />
      <Happening notices={data.notices} />
      <EventsOffers events={data.events} offers={data.offers} />
      <Jobs jobs={data.jobs} />
      <SpacesPromo buildings={data.spaces.buildings} claimList={claimList} />
    </>
  );
}
