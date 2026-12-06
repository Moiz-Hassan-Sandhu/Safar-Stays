import { logoutAction } from "@/app/account-actions";
import { Action, Heading } from "@/components/Shared";
import { requirePageUser } from "@/lib/access";
import { dateValue, listBookings } from "@/lib/reservations";
import { money } from "@/lib/stays";

export const metadata = { title: "My bookings" };

export default async function Dashboard() {
  const user = await requirePageUser("/dashboard", "USER");
  const bookings = await listBookings(user.id);
  return (
    <>
      <Heading label="Dashboard" title="My bookings" description={`Signed in as ${user.name}`} />
      <form action={logoutAction} className="mb-6"><button className="primary">Sign out</button></form>
      {bookings.length === 0 && (
        <section className="panel">
          <h2>You haven’t booked a stay yet.</h2>
          <Action href="/hotels">Explore hotels</Action>
        </section>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {bookings.map((booking) => (
          <article key={booking.id} className="panel">
            <p className="eyebrow">{booking.status}</p>
            <h2>{booking.room.hotel.name}</h2>
            <p>{booking.room.name} · {dateValue(booking.arrival)} – {dateValue(booking.departure)}</p>
            <p className="my-3">{money(booking.total)}</p>
            <Action href={"/dashboard/bookings/" + booking.id}>View booking</Action>
          </article>
        ))}
      </div>
    </>
  );
}
