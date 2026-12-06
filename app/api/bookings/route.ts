import { requireUser } from "@/lib/access";
import { apiError, jsonBody } from "@/lib/errors";
import { createBooking, listBookings } from "@/lib/reservations";

export async function GET() {
  try {
    const user = await requireUser("USER");
    return Response.json({ bookings: await listBookings(user.id) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser("USER");
    const booking = await createBooking(user.id, await jsonBody(request));
    return Response.json({ booking }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
