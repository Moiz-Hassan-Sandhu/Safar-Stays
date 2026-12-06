import { requireUser } from "@/lib/access";
import { apiError, jsonBody } from "@/lib/errors";
import { cancelBooking, changeBooking, getBooking } from "@/lib/reservations";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const user = await requireUser("USER");
    const booking = await getBooking((await params).id, user.id);
    return Response.json({ booking });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    const user = await requireUser("USER");
    const booking = await changeBooking((await params).id, user.id, await jsonBody(request));
    return Response.json({ booking });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const user = await requireUser("USER");
    const booking = await cancelBooking((await params).id, user.id);
    return Response.json({ booking });
  } catch (error) {
    return apiError(error);
  }
}
