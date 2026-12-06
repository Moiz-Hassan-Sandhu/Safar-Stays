import { notFound, redirect } from "next/navigation";
import { cancelBookingAction, changeBookingAction } from "@/app/booking-actions";
import { ActionForm } from "@/components/ActionForm";
import { Back, Heading } from "@/components/Shared";
import { requirePageUser } from "@/lib/access";
import { RequestError } from "@/lib/errors";
import { currentDate, dateValue, getBooking } from "@/lib/reservations";
import { money } from "@/lib/stays";
import { objectId } from "@/lib/validation";

export const metadata = { title: "Booking details" };

export default async function BookingDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requirePageUser("/dashboard/bookings/" + encodeURIComponent(id), "USER");
  if (!objectId.safeParse(id).success) notFound();
  const booking = await getBooking(id, user.id).catch((error: unknown) => {
    if (error instanceof RequestError && error.status === 403) redirect("/forbidden");
    if (error instanceof RequestError && error.status === 404) notFound();
    throw error;
  });
  const editable = booking.status !== "CANCELLED" && dateValue(booking.arrival) >= currentDate();
  return (
    <>
      <Back href="/dashboard">My bookings</Back>
      <Heading label={booking.status} title={booking.room.hotel.name} description={booking.room.name} />
      <section className="panel mb-6 max-w-xl">
        <p>Guest: {booking.guestName}</p>
        <p>Dates: {dateValue(booking.arrival)} – {dateValue(booking.departure)}</p>
        <p>Total: {money(booking.total)}</p>
      </section>
      {editable && (
        <section className="grid max-w-xl gap-5">
          <ActionForm action={changeBookingAction.bind(null, id)} submit="Update dates" className="panel grid gap-3">
            <label className="field">Check in <input key={dateValue(booking.arrival)} name="arrival" type="date" min={currentDate()} defaultValue={dateValue(booking.arrival)} required /></label>
            <label className="field">Check out <input key={dateValue(booking.departure)} name="departure" type="date" min={currentDate()} defaultValue={dateValue(booking.departure)} required /></label>
          </ActionForm>
          <ActionForm action={cancelBookingAction.bind(null, id)} submit="Cancel booking" />
        </section>
      )}
    </>
  );
}
