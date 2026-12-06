import { notFound } from "next/navigation";
import { getRoom } from "@/lib/catalogue";
import { money } from "@/lib/stays";
import { Heading, Action, Back, StayPhoto } from "@/components/Shared";
type Props = { params: Promise<{ id: string }> };
async function readRoom(params: Props["params"]) {
  const { id } = await params;
  return (await getRoom(id)) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const { hotel, room } = await readRoom(params);
  return {
    title: room.name + " at " + hotel.name,
    description: room.amenities.join(", ") + " in " + hotel.city,
  };
}
export default async function RoomPage({ params }: Props) {
  const { hotel, room } = await readRoom(params);
  return (
    <>
      <Back href={"/hotels/" + hotel.id}>{hotel.name}</Back>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <div className="aspect-[1.35] overflow-hidden rounded-sm">
          <StayPhoto
            src={room.image}
            alt={"Representative interior of the " + room.name}
            priority
          />
        </div>
        <div>
          <Heading label={hotel.name + " · " + hotel.city} title={room.name} />
          <p>Accommodates up to {room.capacity} guests.</p>
          <ul className="my-5 grid grid-cols-2 gap-2">
            {room.amenities.map((item) => (
              <li key={item} className="border-t border-line py-2 ">
                {item}
              </li>
            ))}
          </ul>
          <p className="mb-5">
            <strong>{money(room.rate)}</strong> / night
          </p>
          <Action href={"/booking/" + room.id}>Choose dates</Action>
        </div>
      </div>
    </>
  );
}
