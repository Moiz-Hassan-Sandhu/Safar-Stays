"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/access";
import { errorDetails } from "@/lib/errors";
import type { FormState } from "@/lib/form-state";
import { createHotel, deleteHotel, updateHotel } from "@/lib/manage-hotels";
import { adminBookingStatus } from "@/lib/reservations";

export async function saveHotelAction(id: string | null, _state: FormState, data: FormData): Promise<FormState> {
  try {
    await requireUser("ADMIN");
    const input = Object.fromEntries(data);
    if (id) await updateHotel(id, input);
    else await createHotel(input);
    revalidatePath("/", "layout");
    return { success: id ? "Hotel updated." : "Hotel added." };
  } catch (error) {
    return { error: errorDetails(error).message };
  }
}

export async function removeHotelAction(id: string): Promise<FormState> {
  try {
    await requireUser("ADMIN");
    await deleteHotel(id);
    revalidatePath("/", "layout");
    return { success: "Hotel removed." };
  } catch (error) {
    return { error: errorDetails(error).message };
  }
}

export async function changeStatusAction(id: string, _state: FormState, data: FormData): Promise<FormState> {
  try {
    await requireUser("ADMIN");
    await adminBookingStatus(id, Object.fromEntries(data));
    revalidatePath("/admin");
    revalidatePath("/dashboard", "layout");
    return { success: "Booking status updated." };
  } catch (error) {
    return { error: errorDetails(error).message };
  }
}
