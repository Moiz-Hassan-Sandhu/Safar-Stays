import { Prisma } from "@prisma/client";
import { getHotel } from "@/lib/catalogue";
import { RequestError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { hotelCreateInput, hotelUpdateInput, slug } from "@/lib/validation";

function hotelWriteError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") throw new RequestError(400, "This catalogue ID is already in use.");
    if (error.code === "P2025") throw new RequestError(404, "Hotel or destination not found.");
  }
  throw error;
}

export async function createHotel(input: unknown) {
  const { roomName, capacity, rate, destinationId, ...hotel } = hotelCreateInput.parse(input);
  try {
    await prisma.hotel.create({
      data: {
        ...hotel,
        destination: { connect: { id: destinationId } },
        rooms: { create: { slug: hotel.slug + "-standard", name: roomName, capacity, rate, image: hotel.image } },
      },
    });
    return getHotel(hotel.slug);
  } catch (error) {
    hotelWriteError(error);
  }
}

export async function updateHotel(id: string, input: unknown) {
  const parsed = slug.parse(id);
  const { destinationId, ...fields } = hotelUpdateInput.parse(input);
  try {
    await prisma.hotel.update({
      where: { slug: parsed },
      data: { ...fields, ...(destinationId && { destination: { connect: { id: destinationId } } }) },
    });
    return getHotel(parsed);
  } catch (error) {
    hotelWriteError(error);
  }
}

export async function deleteHotel(id: string) {
  const parsed = slug.parse(id);
  try {
    await prisma.$transaction(async (tx) => {
      const hotel = await tx.hotel.findUnique({
        where: { slug: parsed }, select: { id: true, rooms: { select: { id: true } } },
      });
      if (!hotel) throw new RequestError(404, "Hotel not found.");
      const roomIds = hotel.rooms.map(({ id }) => id);
      const bookings = await tx.booking.count({ where: { roomId: { in: roomIds } } });
      if (bookings) throw new RequestError(400, "Hotels with booking history cannot be deleted.");
      await tx.roomAmenity.deleteMany({ where: { roomId: { in: roomIds } } });
      await tx.room.deleteMany({ where: { hotelId: hotel.id } });
      await tx.hotel.delete({ where: { id: hotel.id } });
    });
  } catch (error) {
    hotelWriteError(error);
  }
}
