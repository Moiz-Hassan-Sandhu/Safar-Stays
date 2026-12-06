import { Prisma } from "@prisma/client";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import type { Hotel, Room } from "@/lib/stays";

const roomInclude = {
  amenities: { orderBy: { position: "asc" }, include: { amenity: true } },
} as const satisfies Prisma.RoomInclude;
const hotelInclude = {
  destination: true,
  rooms: { orderBy: [{ position: "asc" }, { slug: "asc" }], include: roomInclude },
} satisfies Prisma.HotelInclude;

function displayRoom(room: Prisma.RoomGetPayload<{ include: typeof roomInclude }>): Room {
  return {
    id: room.slug,
    name: room.name,
    rate: room.rate,
    image: room.image,
    capacity: room.capacity,
    amenities: room.amenities.map(({ amenity }) => amenity.name),
  };
}

function displayHotel(hotel: Prisma.HotelGetPayload<{ include: typeof hotelInclude }>): Hotel {
  return {
    id: hotel.slug,
    name: hotel.name,
    city: hotel.destination.city,
    region: hotel.destination.region,
    style: hotel.style,
    description: hotel.description,
    image: hotel.image,
    rooms: hotel.rooms.map(displayRoom),
  };
}

export async function listHotels(filters?: { q?: string; city?: string; skip?: number; take?: number }) {
  const contains = filters?.q ? { contains: filters.q, mode: "insensitive" as const } : undefined;
  const hotels = await prisma.hotel.findMany({
    where: {
      ...(filters?.city && { destination: { city: filters.city } }),
      ...(contains && { OR: [
        { name: contains }, { style: contains }, { destination: { city: contains } },
      ] }),
    },
    orderBy: [{ position: "asc" }, { slug: "asc" }],
    include: hotelInclude,
    skip: filters?.skip,
    take: filters?.take,
  });
  return hotels.map(displayHotel);
}

export const getHotel = cache(async (slug: string) => {
  const hotel = await prisma.hotel.findUnique({ where: { slug }, include: hotelInclude });
  return hotel ? displayHotel(hotel) : null;
});

export const getRoom = cache(async (slug: string) => {
  const room = await prisma.room.findUnique({
    where: { slug },
    include: { ...roomInclude, hotel: { include: hotelInclude } },
  });
  return room ? { hotel: displayHotel(room.hotel), room: displayRoom(room) } : null;
});
