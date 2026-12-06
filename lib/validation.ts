import { z } from "zod";

export const email = z.string().trim().toLowerCase().max(254)
  .pipe(z.email("Enter a valid email address."));
const password = z.string().min(8, "Use at least eight password characters.")
  .refine((value) => Buffer.byteLength(value, "utf8") <= 72, "Use a shorter password.");
export const loginInput = z.object({
  email,
  password: z.string().min(1, "Enter your password.")
    .refine((value) => Buffer.byteLength(value, "utf8") <= 72, "Use a shorter password."),
});
export const registerInput = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80),
  email,
  password,
});

export const slug = z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid catalogue ID.");
export const objectId = z.string().regex(/^[0-9a-f]{24}$/, "Invalid booking ID.");
const image = z.string().max(140).regex(/^\/photos\/[a-z0-9-]+\.webp$/, "Use a bundled /photos/ image path.");
export const hotelInput = z.object({
  name: z.string().trim().min(2, "Enter a hotel name.").max(100),
  style: z.string().trim().min(2, "Enter a hotel style.").max(70),
  description: z.string().trim().min(8, "Enter a description.").max(1000),
  image,
  destinationId: z.string().regex(/^[0-9a-f]{24}$/, "Select a destination."),
});
export const hotelCreateInput = hotelInput.extend({
  slug,
  roomName: z.string().trim().min(2, "Enter an initial room name.").max(80),
  rate: z.coerce.number().int().min(1, "Enter a nightly rate.").max(1_000_000),
  capacity: z.coerce.number().int().min(1, "Enter a room capacity.").max(100),
});
export const hotelUpdateInput = hotelInput.partial()
  .refine((value) => Object.keys(value).length > 0, "Provide a hotel field to update.");

const stayDate = z.iso.date("Enter a valid date.");
export const bookingDates = z.object({
  arrival: stayDate,
  departure: stayDate,
}).refine((value) => value.departure > value.arrival, "Checkout must be after check-in.");
export const bookingInput = z.object({
  arrival: stayDate,
  departure: stayDate,
  room: slug,
  guestName: z.string().trim().min(2, "Enter the guest’s name.").max(100),
}).refine((value) => value.departure > value.arrival, "Checkout must be after check-in.");
export const statusInput = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "CANCELLED"]),
});
