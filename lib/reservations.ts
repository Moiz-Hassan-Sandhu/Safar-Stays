import { Prisma } from "@prisma/client";
import { RequestError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { bookingDates, bookingInput, objectId, statusInput } from "@/lib/validation";

const dateFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit",
});
const selectBooking = {
  id: true,
  guestName: true,
  arrival: true,
  departure: true,
  rate: true,
  total: true,
  status: true,
  room: { select: { name: true, slug: true, hotel: { select: { name: true, slug: true } } } },
} as const satisfies Prisma.BookingSelect;

export const dateValue = (date: Date) => date.toISOString().slice(0, 10);
export const currentDate = () => dateFormat.format(new Date());

function dates(input: { arrival: string; departure: string }) {
  if (input.arrival < currentDate()) {
    throw new RequestError(400, "Check-in must be today or later.");
  }
  return {
    arrival: new Date(input.arrival + "T00:00:00.000Z"),
    departure: new Date(input.departure + "T00:00:00.000Z"),
  };
}

function stayTotal(rate: number, arrival: Date, departure: Date) {
  const total = rate * ((departure.getTime() - arrival.getTime()) / 86_400_000);
  if (total > 2_147_483_647) throw new RequestError(400, "Choose a shorter stay.");
  return total;
}

async function transaction<T>(operation: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await prisma.$transaction(operation);
    } catch (error) {
      if (attempt >= 2 || !(error instanceof Prisma.PrismaClientKnownRequestError)
        || error.code !== "P2034") throw error;
    }
  }
}

async function ensureAvailable(
  tx: Prisma.TransactionClient,
  roomId: string,
  arrival: Date,
  departure: Date,
  exceptId?: string,
) {
  // Updating the room makes concurrent writes for the same inventory conflict.
  await tx.room.update({ where: { id: roomId }, data: { bookingRevision: { increment: 1 } } });
  const overlapping = await tx.booking.findFirst({
    where: {
      roomId,
      ...(exceptId && { id: { not: exceptId } }),
      status: { not: "CANCELLED" },
      arrival: { lt: departure },
      departure: { gt: arrival },
    },
    select: { id: true },
  });
  if (overlapping) throw new RequestError(400, "This room is booked for part of that stay.");
}

export function listBookings(userId: string) {
  return prisma.booking.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, select: selectBooking });
}

export function listAdminBookings() {
  return prisma.booking.findMany({
    orderBy: { createdAt: "desc" },
    select: { ...selectBooking, user: { select: { name: true, email: true } } },
  });
}

async function ownedBooking(tx: Prisma.TransactionClient, id: string, userId: string) {
  const booking = await tx.booking.findUnique({ where: { id }, select: { ...selectBooking, userId: true, roomId: true } });
  if (!booking) throw new RequestError(404, "Booking not found.");
  if (booking.userId !== userId) throw new RequestError(403, "This booking belongs to another account.");
  return booking;
}

export async function getBooking(id: string, userId: string) {
  const parsed = objectId.parse(id);
  const booking = await prisma.booking.findFirst({ where: { id: parsed, userId }, select: selectBooking });
  if (booking) return booking;
  const exists = await prisma.booking.findUnique({ where: { id: parsed }, select: { id: true } });
  if (exists) throw new RequestError(403, "This booking belongs to another account.");
  throw new RequestError(404, "Booking not found.");
}

export function createBooking(userId: string, input: unknown) {
  const data = bookingInput.parse(input);
  const { arrival, departure } = dates(data);
  return transaction(async (tx) => {
    const room = await tx.room.findUnique({ where: { slug: data.room }, select: { id: true, rate: true } });
    if (!room) throw new RequestError(404, "Room not found.");
    await ensureAvailable(tx, room.id, arrival, departure);
    return tx.booking.create({
      data: {
        userId, roomId: room.id, guestName: data.guestName, arrival, departure,
        rate: room.rate, total: stayTotal(room.rate, arrival, departure),
      },
      select: selectBooking,
    });
  });
}

export function changeBooking(id: string, userId: string, input: unknown) {
  const parsed = objectId.parse(id);
  const { arrival, departure } = dates(bookingDates.parse(input));
  return transaction(async (tx) => {
    const booking = await ownedBooking(tx, parsed, userId);
    if (booking.status === "CANCELLED" || dateValue(booking.arrival) < currentDate()) {
      throw new RequestError(400, "This booking can no longer be changed.");
    }
    await ensureAvailable(tx, booking.roomId, arrival, departure, parsed);
    return tx.booking.update({
      where: { id: parsed, userId },
      data: { arrival, departure, total: stayTotal(booking.rate, arrival, departure) },
      select: selectBooking,
    });
  });
}

export function cancelBooking(id: string, userId: string) {
  const parsed = objectId.parse(id);
  return transaction(async (tx) => {
    const booking = await ownedBooking(tx, parsed, userId);
    if (booking.status !== "CANCELLED" && dateValue(booking.arrival) < currentDate()) {
      throw new RequestError(400, "This booking can no longer be cancelled.");
    }
    return tx.booking.update({ where: { id: parsed, userId }, data: { status: "CANCELLED" }, select: selectBooking });
  });
}

export function adminBookingStatus(id: string, input: unknown) {
  const parsed = objectId.parse(id);
  const { status } = statusInput.parse(input);
  return transaction(async (tx) => {
    const booking = await tx.booking.findUnique({ where: { id: parsed } });
    if (!booking) throw new RequestError(404, "Booking not found.");
    if (booking.status === "CANCELLED" && status !== "CANCELLED") {
      await ensureAvailable(tx, booking.roomId, booking.arrival, booking.departure, parsed);
    }
    return tx.booking.update({ where: { id: parsed }, data: { status }, select: selectBooking });
  });
}
