import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const role = searchParams.get("role")

  const users = await prisma.user.findMany({
    where: role ? { role: role as any } : {},
    select: { id: true, name: true, email: true, role: true },
  })

  return NextResponse.json(users)
}
