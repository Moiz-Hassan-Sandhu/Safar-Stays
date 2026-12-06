import { requireUser } from "@/lib/access";
import { apiError, jsonBody } from "@/lib/errors";
import { adminBookingStatus } from "@/lib/reservations";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireUser("ADMIN");
    const booking = await adminBookingStatus((await params).id, await jsonBody(request));
    return Response.json({ booking });
  } catch (error) {
    return apiError(error);
  }
}
