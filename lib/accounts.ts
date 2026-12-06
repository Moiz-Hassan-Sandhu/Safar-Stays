import { Prisma } from "@prisma/client";
import { hash } from "bcryptjs";
import { RequestError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { registerInput } from "@/lib/validation";

export async function registerAccount(input: unknown) {
  const { email, name, password } = registerInput.parse(input);
  try {
    return await prisma.user.create({
      data: { email, name, passwordHash: await hash(password, 12), role: "USER" },
      select: { id: true, email: true, name: true, role: true },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new RequestError(400, "An account already uses that email address.");
    }
    throw error;
  }
}
