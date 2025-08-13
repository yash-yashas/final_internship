import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "../auth/[...nextauth]/route"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const role = session.user.role
  const userId = session.user.id

  if (role === "ADMIN") {
    const totalTasks = await prisma.task.count()
    const completedTasks = await prisma.task.count({ where: { status: "COMPLETED" } })
    const activeInterns = await prisma.user.count({ where: { role: "INTERN" } })

    return NextResponse.json({
      role,
      totalTasks,
      completedTasks,
      activeInterns
    })
  }

  if (role === "MENTOR") {
    const tasks = await prisma.task.findMany({
      where: { mentorId: userId },
      select: { id: true, status: true, intern: { select: { name: true } } }
    })

    const pending = tasks.filter(t => t.status !== "COMPLETED").length
    const completed = tasks.filter(t => t.status === "COMPLETED").length

    const internPerformance = Object.values(
      tasks.reduce((acc, task) => {
        const internName = task.intern?.name || "Unknown"
        if (!acc[internName]) acc[internName] = { name: internName, completed: 0, pending: 0 }
        if (task.status === "COMPLETED") acc[internName].completed++
        else acc[internName].pending++
        return acc
      }, {} as Record<string, { name: string; completed: number; pending: number }>)
    )

    return NextResponse.json({
      role,
      pending,
      completed,
      internPerformance
    })
  }

  if (role === "INTERN") {
    const totalTasks = await prisma.task.count({ where: { internId: userId } })
    const completedTasks = await prisma.task.count({
      where: { internId: userId, status: "COMPLETED" }
    })

    return NextResponse.json({
      role,
      totalTasks,
      completedTasks
    })
  }

  return NextResponse.json({ error: "Role not supported" }, { status: 403 })
}
