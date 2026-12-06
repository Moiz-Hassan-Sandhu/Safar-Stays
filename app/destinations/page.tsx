import Link from "next/link";
import { listHotels } from "@/lib/catalogue";
import { Heading, StayPhoto } from "@/components/Shared";
export const metadata = {
  title: "Destinations",
  description:
    "Explore Hunza, Lahore, Sukkur, Skardu and Islamabad through independent hotels.",
};
export const dynamic = "force-dynamic";

export default async function Destinations() {
  const hotels = await listHotels();
  const cities = [...new Set(hotels.map((hotel) => hotel.city))];
  return (
    <>
      <Heading
        label="Across Pakistan"
        title="Destinations"
        description="Choose a city to explore its collection of stays."
      />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {cities.map((city) => {
          const local = hotels.filter((h) => h.city === city);
          return (
            <Link
              className="card"
              href={"/hotels?city=" + encodeURIComponent(city)}
              key={city}
            >
              <div className="aspect-[1.9] overflow-hidden rounded-sm">
                <StayPhoto
                  src={local[0].image}
                  alt={"Exterior or courtyard representing " + local[0].name}
                />
              </div>
              <p className="eyebrow mt-4">{local[0].region}</p>
              <h2 className="card-title mt-1">{city} ↗</h2>
              <p className="small">{local.length} hotels</p>
            </Link>
          );
        })}
      </div>
    </>
  );
}
