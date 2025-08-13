import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"

// Create a new submission
export async function POST(req: Request) {
  try {
    const { taskId, userId, content } = await req.json()

    if (!taskId || !userId || !content) {
      return NextResponse.json(
        { error: "taskId, userId and content are required" },
        { status: 400 }
      )
    }

    const submission = await prisma.submission.create({
      data: { taskId, userId, content },
      include: {
        task: { select: { title: true } },
        user: { select: { name: true, email: true } },
      },
    })

    return NextResponse.json(submission)
  } catch (e) {
    console.error(e)
    return NextResponse.json(
      { error: "Failed to create submission" },
      { status: 500 }
    )
  }
}

// Update submission feedback
export async function PATCH(req: Request) {
  try {
    const { submissionId, feedback } = await req.json()

    if (!submissionId || !feedback) {
      return NextResponse.json(
        { error: "submissionId and feedback are required" },
        { status: 400 }
      )
    }

    const updated = await prisma.submission.update({
      where: { id: submissionId },
      data: { feedback },
    })

    return NextResponse.json(updated)
  } catch (e) {
    console.error(e)
    return NextResponse.json(
      { error: "Failed to update submission" },
      { status: 500 }
    )
  }
}

// Get all submissions
export async function GET() {
  try {
    const submissions = await prisma.submission.findMany({
      include: {
        task: { select: { title: true } },
        user: { select: { name: true, email: true } }
      },
      orderBy: { submittedAt: "desc" }
    })

    return NextResponse.json(submissions)
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: "Failed to fetch submissions" },
      { status: 500 }
    )
  }
}
