import { Heading } from "@/components/Shared";
import HotelExplorer from "@/components/HotelExplorer";
import { listHotels } from "@/lib/catalogue";
export const metadata = {
  title: "Explore hotels",
  description:
    "Search hotels by destination and compare nightly rates.",
};
export default async function HotelsPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>;
}) {
  const { city } = await searchParams;
  const hotels = await listHotels();
  const cities = [...new Set(hotels.map((hotel) => hotel.city))];
  const initialCity = cities.find((item) => item === city) ?? "";
  return (
    <>
      <Heading
        label="The collection"
        title="Explore hotels"
        description="Find a mountain lodge, a city hideaway or a room by the river."
      />
      <HotelExplorer
        key={initialCity}
        hotels={hotels}
        cities={cities}
        initialCity={initialCity}
      />
    </>
  );
}
