import { NextResponse } from "next/server";
import { auth } from "@/auth";

export const proxy = auth((request) => {
  const { pathname, search } = request.nextUrl;
  const isEntry = pathname === "/login" || pathname === "/register";
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  if (isEntry) {
    if (request.auth) {
      return NextResponse.redirect(new URL(request.auth.user.role === "ADMIN" ? "/admin" : "/dashboard", request.url));
    }
    return NextResponse.next();
  }
  if (!request.auth) {
    const login = new URL("/login", request.url);
    login.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(login);
  }
  if (isAdmin && request.auth.user.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/forbidden", request.url));
  }
  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/booking/:path*", "/login", "/register"],
};
