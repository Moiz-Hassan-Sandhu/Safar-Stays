import { requireUser } from "@/lib/access";
import { getHotel } from "@/lib/catalogue";
import { apiError, jsonBody, RequestError } from "@/lib/errors";
import { deleteHotel, updateHotel } from "@/lib/manage-hotels";
import { slug } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const hotel = await getHotel(slug.parse((await params).id));
    if (!hotel) throw new RequestError(404, "Hotel not found.");
    return Response.json({ hotel });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    await requireUser("ADMIN");
    const hotel = await updateHotel((await params).id, await jsonBody(request));
    return Response.json({ hotel });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    await requireUser("ADMIN");
    await deleteHotel((await params).id);
    return Response.json({ deleted: true });
  } catch (error) {
    return apiError(error);
  }
}
