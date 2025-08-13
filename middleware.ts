import { getToken } from "next-auth/jwt"
import { NextResponse, NextRequest } from "next/server"

export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })

  const url = new URL(req.url)

  // If not logged in → redirect to signin
  if (!token) {
    return NextResponse.redirect(new URL("/auth/signin", req.url))
  }

  // Example role-based restriction:
  if (url.pathname.startsWith("/admin") && token.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/unauthorized", req.url))
  }

  if (
    url.pathname.startsWith("/mentor") &&
    !["MENTOR", "ADMIN"].includes(token.role as string)
  ) {
    return NextResponse.redirect(new URL("/unauthorized", req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/admin/:path*", "/mentor/:path*","/intern/:path*"], // Protect these routes
}
