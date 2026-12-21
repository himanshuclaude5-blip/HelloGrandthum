import { Hero } from "@/components/home/hero";
import { Categories } from "@/components/home/categories";
import { Offices } from "@/components/home/offices";
import { Retail } from "@/components/home/retail";
import { Happening } from "@/components/home/happening";
import { EventsOffers } from "@/components/home/events-offers";
import { Jobs } from "@/components/home/jobs";
import { SpacesPromo } from "@/components/home/spaces-promo";
import { getHomeData } from "@/lib/data";

export default async function HomePage() {
  const data = await getHomeData();

  return (
    <>
      <Hero stats={data.stats} towers={data.towers} categories={data.categories} />
      <Categories categories={data.categories} />
      <Offices offices={data.offices} />
      <Retail shops={data.shops} />
      <Happening notices={data.notices} />
      <EventsOffers events={data.events} offers={data.offers} />
      <Jobs jobs={data.jobs} />
      <SpacesPromo {...data.spaces} />
    </>
  );
}
