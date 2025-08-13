import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"

export async function GET() {
  const interns = await prisma.user.findMany({
    where: { role: "INTERN" },
    select: { id: true, name: true, email: true }
  })
  return NextResponse.json(interns)
}
