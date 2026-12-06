import { z } from "zod";
import { requireUser } from "@/lib/access";
import { listHotels } from "@/lib/catalogue";
import { apiError, jsonBody } from "@/lib/errors";
import { createHotel } from "@/lib/manage-hotels";

const listQuery = z.object({
  q: z.string().trim().max(100).optional(),
  city: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export async function GET(request: Request) {
  try {
    const { q, city, page, limit } = listQuery.parse(Object.fromEntries(new URL(request.url).searchParams));
    const hotels = await listHotels({ q, city, skip: (page - 1) * limit, take: limit });
    return Response.json({ hotels, page, limit });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireUser("ADMIN");
    const hotel = await createHotel(await jsonBody(request));
    return Response.json({ hotel }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
