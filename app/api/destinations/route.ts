import { apiError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const destinations = await prisma.destination.findMany({
      orderBy: { city: "asc" }, select: { id: true, city: true, region: true },
    });
    return Response.json({ destinations });
  } catch (error) {
    return apiError(error);
  }
}
