import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const userId = searchParams.get("userId")

  if (!userId) {
    return NextResponse.json({ error: "User ID is required" }, { status: 400 })
  }

  const tasks = await prisma.task.findMany({
    where: { mentorId: userId },
    include: {
      intern: { select: { id: true, name: true, email: true } }
    },
    orderBy: { createdAt: "desc" }
  })

  return NextResponse.json(tasks)
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { title, description, mentorId, internId } = body

    if (!title || !description || !mentorId || !internId) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    const newTask = await prisma.task.create({
      data: { title, description, mentorId, internId }
    })

    return NextResponse.json(newTask)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json()
    const { taskId, status } = body

    if (!taskId || !status) {
      return NextResponse.json({ error: "Task ID and status are required" }, { status: 400 })
    }

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: { status }
    })

    return NextResponse.json(updatedTask)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 })
  }
}
