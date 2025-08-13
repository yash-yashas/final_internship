import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const mentorId = searchParams.get("mentorId")

    if (!mentorId) {
      return NextResponse.json(
        { error: "Mentor ID is required" },
        { status: 400 }
      )
    }

    const submissions = await prisma.submission.findMany({
      where: {
        task: { mentorId },
      },
      include: {
        task: { select: { id: true, title: true } },
        user: { select: { id: true, name: true, email: true } }, // intern who submitted
      },
      orderBy: { submittedAt: "desc" },
    })

    return NextResponse.json(submissions)
  } catch (e) {
    console.error(e)
    return NextResponse.json(
      { error: "Failed to fetch submissions" },
      { status: 500 }
    )
  }
}
