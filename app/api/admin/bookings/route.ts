import { requireUser } from "@/lib/access";
import { apiError } from "@/lib/errors";
import { listAdminBookings } from "@/lib/reservations";

export async function GET() {
  try {
    await requireUser("ADMIN");
    return Response.json({ bookings: await listAdminBookings() });
  } catch (error) {
    return apiError(error);
  }
}
