"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { ZodError } from "zod";
import { signIn, signOut } from "@/auth";
import { registerAccount } from "@/lib/accounts";
import { safeCallback } from "@/lib/callback";
import { errorDetails } from "@/lib/errors";
import type { FormState } from "@/lib/form-state";
import { loginInput } from "@/lib/validation";

export async function loginAction(_state: FormState, data: FormData): Promise<FormState> {
  try {
    const input = loginInput.parse(Object.fromEntries(data));
    await signIn("credentials", { ...input, redirectTo: safeCallback(data.get("callbackUrl")) });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: error.type === "CredentialsSignin"
        ? "Incorrect email or password."
        : "Sign-in is unavailable. Please try again." };
    }
    if (error instanceof ZodError) {
      return { error: errorDetails(error).message };
    }
    throw error;
  }
  return {};
}

export async function registerAction(_state: FormState, data: FormData): Promise<FormState> {
  try {
    await registerAccount(Object.fromEntries(data));
  } catch (error) {
    return { error: errorDetails(error).message };
  }
  const query = new URLSearchParams({ registered: "1", callbackUrl: safeCallback(data.get("callbackUrl")) });
  redirect("/login?" + query);
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
