export type { Hotel, Room } from "@/data/hotels";

export function money(value: number) {
  return "PKR " + value.toLocaleString("en-US");
}
