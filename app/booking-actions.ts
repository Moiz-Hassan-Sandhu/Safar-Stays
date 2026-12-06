"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/access";
import { errorDetails } from "@/lib/errors";
import type { FormState } from "@/lib/form-state";
import { cancelBooking, changeBooking, createBooking } from "@/lib/reservations";

export async function createBookingAction(_state: FormState, data: FormData): Promise<FormState> {
  let id: string;
  try {
    const user = await requireUser("USER");
    const booking = await createBooking(user.id, Object.fromEntries(data));
    id = booking.id;
  } catch (error) {
    return { error: errorDetails(error).message };
  }
  revalidatePath("/dashboard");
  redirect("/dashboard/bookings/" + id);
}

export async function changeBookingAction(id: string, _state: FormState, data: FormData): Promise<FormState> {
  try {
    const user = await requireUser("USER");
    await changeBooking(id, user.id, Object.fromEntries(data));
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/bookings/" + id);
    return { success: "Your dates were updated." };
  } catch (error) {
    return { error: errorDetails(error).message };
  }
}

export async function cancelBookingAction(id: string): Promise<FormState> {
  try {
    const user = await requireUser("USER");
    await cancelBooking(id, user.id);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/bookings/" + id);
    return { success: "Your booking was cancelled." };
  } catch (error) {
    return { error: errorDetails(error).message };
  }
}
