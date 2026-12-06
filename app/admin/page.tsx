import { logoutAction } from "@/app/account-actions";
import { changeStatusAction, removeHotelAction, saveHotelAction } from "@/app/admin/actions";
import { ActionForm } from "@/components/ActionForm";
import { Heading } from "@/components/Shared";
import { requirePageUser } from "@/lib/access";
import { listHotels } from "@/lib/catalogue";
import { prisma } from "@/lib/prisma";
import { dateValue, listAdminBookings } from "@/lib/reservations";
import { money, type Hotel } from "@/lib/stays";

export const metadata = { title: "Admin dashboard" };

type Destination = { id: string; city: string };

function HotelFields({ destinations, hotel }: { destinations: Destination[]; hotel?: Hotel }) {
  return (
    <>
      {!hotel && <label className="field">Hotel URL ID <input name="slug" placeholder="example-hotel" pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={100} required /></label>}
      <label className="field">Name <input name="name" defaultValue={hotel?.name} maxLength={100} required /></label>
      <label className="field">Style <input name="style" defaultValue={hotel?.style} maxLength={70} required /></label>
      <label className="field">Destination
        <select name="destinationId" required defaultValue={destinations.find((item) => item.city === hotel?.city)?.id ?? ""}>
          <option value="" disabled>Choose a destination</option>
          {destinations.map((item) => <option key={item.id} value={item.id}>{item.city}</option>)}
        </select>
      </label>
      <label className="field">Description <textarea name="description" defaultValue={hotel?.description} maxLength={1000} rows={3} required /></label>
      <label className="field">Bundled photo path <input name="image" defaultValue={hotel?.image ?? "/photos/apricot-house.webp"} maxLength={140} required /></label>
      {!hotel && <>
        <label className="field">First room name <input name="roomName" maxLength={80} required /></label>
        <label className="field">Nightly rate (PKR) <input name="rate" type="number" min={1} max={1000000} required /></label>
        <label className="field">Room capacity <input name="capacity" type="number" min={1} max={100} required /></label>
      </>}
    </>
  );
}

export default async function Admin() {
  const user = await requirePageUser("/admin", "ADMIN");
  const [hotels, destinations, bookings] = await Promise.all([
    listHotels(),
    prisma.destination.findMany({ orderBy: { city: "asc" }, select: { id: true, city: true } }),
    listAdminBookings(),
  ]);
  return (
    <>
      <Heading label="Administration" title="Admin dashboard" description={`Signed in as ${user.name}`} />
      <form action={logoutAction} className="mb-8"><button className="primary">Sign out</button></form>
      <section className="grid gap-4">
        <h2>Hotels</h2>
        <details className="panel">
          <summary className="cursor-pointer font-semibold">Add a hotel</summary>
          <ActionForm action={saveHotelAction.bind(null, null)} className="mt-4 grid gap-3 sm:grid-cols-2" submit="Add hotel">
            <HotelFields destinations={destinations} />
          </ActionForm>
        </details>
        {hotels.map((hotel) => (
          <details key={hotel.id} className="panel">
            <summary className="cursor-pointer">{hotel.name} · {hotel.city}</summary>
            <ActionForm action={saveHotelAction.bind(null, hotel.id)} className="mt-4 grid gap-3 sm:grid-cols-2" submit="Save changes">
              <HotelFields destinations={destinations} hotel={hotel} />
            </ActionForm>
            <ActionForm action={removeHotelAction.bind(null, hotel.id)} submit="Delete hotel" className="mt-3" />
          </details>
        ))}
      </section>
      <section className="mt-10 grid gap-4">
        <h2>All bookings</h2>
        {bookings.length === 0 && <p>No bookings have been made yet.</p>}
        {bookings.map((booking) => (
          <article className="panel" key={booking.id}>
            <h3>{booking.room.hotel.name} · {booking.room.name}</h3>
            <p>{booking.guestName} · {booking.user.email}</p>
            <p>{dateValue(booking.arrival)} – {dateValue(booking.departure)} · {money(booking.total)}</p>
            <ActionForm action={changeStatusAction.bind(null, booking.id)} submit="Update status" className="mt-4 max-w-xs">
              <label className="field">Status
                <select name="status" key={booking.status} defaultValue={booking.status}>
                  <option value="PENDING">Pending</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </label>
            </ActionForm>
          </article>
        ))}
      </section>
    </>
  );
}
