import { notFound } from "next/navigation";
import { requirePageUser } from "@/lib/access";
import { getRoom } from "@/lib/catalogue";
import { currentDate } from "@/lib/reservations";
import { Back, Heading } from "@/components/Shared";
import BookingForm from "@/components/BookingForm";
type Props = { params: Promise<{ id: string }> };
async function getSelection(params: Props["params"]) {
  const { id } = await params;
  await requirePageUser("/booking/" + encodeURIComponent(id), "USER");
  return (await getRoom(id)) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const { hotel, room } = await getSelection(params);
  return {
    title: "Book " + room.name,
    description: "Select dates for your stay at " + hotel.name,
  };
}
export default async function Booking({ params }: Props) {
  const { hotel, room } = await getSelection(params);
  return (
    <>
      <Back href={"/rooms/" + room.id}>Room details</Back>
      <Heading label="Reservations" title="Plan your stay" />
      <BookingForm key={room.id} hotel={hotel} room={room} minimumDate={currentDate()} />
    </>
  );
}
