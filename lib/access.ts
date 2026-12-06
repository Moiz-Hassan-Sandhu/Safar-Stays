import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/auth";
import { RequestError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

type Role = "USER" | "ADMIN";
const currentUser = cache(async () => {
  const session = await auth();
  if (!session?.user.id) return null;
  return prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, role: true, name: true, email: true },
  });
});

export async function requireUser(role?: Role) {
  const user = await currentUser();
  if (!user) throw new RequestError(401, "Sign in to continue.");
  if (role && user.role !== role) throw new RequestError(403, "You do not have access to this action.");
  return user;
}

export async function requirePageUser(path: string, role?: Role) {
  const user = await currentUser();
  if (!user) redirect("/login?callbackUrl=" + encodeURIComponent(path));
  if (role && user.role !== role) redirect(user.role === "ADMIN" ? "/admin" : "/forbidden");
  return user;
}
