import { getRoom } from "@/lib/catalogue";
import { apiError, RequestError } from "@/lib/errors";
import { slug } from "@/lib/validation";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const result = await getRoom(slug.parse((await params).id));
    if (!result) throw new RequestError(404, "Room not found.");
    return Response.json(result);
  } catch (error) {
    return apiError(error);
  }
}
