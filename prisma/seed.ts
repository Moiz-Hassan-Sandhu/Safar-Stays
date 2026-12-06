import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { hotels } from "../data/hotels.ts";

const prisma = new PrismaClient();

function seedPassword(key: string) {
  const password = process.env[key] ?? "";
  if (password.length < 12 || Buffer.byteLength(password) > 72) {
    throw new Error(`Set ${key} to a password of at least 12 characters and at most 72 UTF-8 bytes.`);
  }
  return password;
}

async function seed() {
  const accounts = [
    { email: "admin@test.com", name: "Safar Admin", role: "ADMIN", key: "SEED_ADMIN_PASSWORD" },
    { email: "user@test.com", name: "Safar Customer", role: "USER", key: "SEED_CUSTOMER_PASSWORD" },
    { email: "second@test.com", name: "Second Customer", role: "USER", key: "SEED_SECOND_CUSTOMER_PASSWORD" },
  ] as const;
  const passwords = accounts.map(({ key }) => seedPassword(key));
  if (new Set(passwords).size !== accounts.length) throw new Error("Use distinct seed passwords.");

  for (const [position, hotel] of hotels.entries()) {
    const destination = await prisma.destination.upsert({
      where: { city: hotel.city },
      update: {},
      create: { city: hotel.city, region: hotel.region },
    });
    const saved = await prisma.hotel.upsert({
      where: { slug: hotel.id },
      update: {},
      create: {
        slug: hotel.id, name: hotel.name, description: hotel.description,
        style: hotel.style, image: hotel.image, position, destinationId: destination.id,
      },
    });

    for (const [roomPosition, room] of hotel.rooms.entries()) {
      const savedRoom = await prisma.room.upsert({
        where: { slug: room.id },
        update: {},
        create: {
          slug: room.id, name: room.name, rate: room.rate, image: room.image,
          capacity: room.capacity, position: roomPosition, hotelId: saved.id,
        },
      });
      for (const [amenityPosition, name] of room.amenities.entries()) {
        const amenity = await prisma.amenity.upsert({
          where: { name }, update: {}, create: { name },
        });
        const pair = { roomId: savedRoom.id, amenityId: amenity.id };
        await prisma.roomAmenity.upsert({
          where: { roomId_amenityId: pair },
          update: {},
          create: { ...pair, position: amenityPosition },
        });
      }
    }
  }

  for (const [index, { email, name, role }] of accounts.entries()) {
    const existing = await prisma.user.findUnique({ where: { email }, select: { role: true } });
    if (existing && existing.role !== role) throw new Error(`Seed account role mismatch for ${email}.`);
    if (!existing) {
      await prisma.user.create({
        data: { email, name, role, passwordHash: await hash(passwords[index], 12) },
      });
    }
  }

  console.log(`Seeded ${hotels.length} hotels, ${hotels.reduce((count, hotel) => count + hotel.rooms.length, 0)} rooms, and verified seed accounts.`);
}

seed().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
