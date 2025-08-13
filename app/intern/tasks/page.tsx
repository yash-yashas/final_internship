"use client"

import { useEffect, useState } from "react"

interface Mentor {
  id?: string
  name: string | null
  email: string | null
}

interface Task {
  id: string
  title: string
  description: string
  status: "TODO" | "IN_PROGRESS" | "COMPLETED" | string
  mentor?: Mentor
}

export default function InternTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const userId =
    typeof window !== "undefined" ? localStorage.getItem("userId") : null

  useEffect(() => {
    if (!userId) return
    fetch(`/api/tasks/intern?userId=${userId}`)
      .then((res) => res.json())
      .then((data: Task[]) => {
        setTasks(data)
        setLoading(false)
      })
  }, [userId])

  const updateStatus = async (taskId: string, status: Task["status"]) => {
    await fetch(`/api/tasks/intern`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, status }),
    })
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status } : t))
    )
  }

  if (loading) return <p className="p-4">Loading tasks...</p>

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">My Tasks</h1>
      {tasks.length === 0 ? (
        <p>No tasks assigned yet.</p>
      ) : (
        <table className="w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 border text-left">Title</th>
              <th className="p-2 border text-left">Description</th>
              <th className="p-2 border text-left">Mentor</th>
              <th className="p-2 border">Status</th>
              <th className="p-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td className="p-2 border">{task.title}</td>
                <td className="p-2 border">{task.description}</td>
                <td className="p-2 border">
                  {task.mentor?.name || "N/A"}{" "}
                  {task.mentor?.email ? `(${task.mentor.email})` : ""}
                </td>
                <td className="p-2 border">{task.status}</td>
                <td className="p-2 border space-x-2">
                  <select
                    value={task.status}
                    onChange={(e) =>
                      updateStatus(task.id, e.target.value as Task["status"])
                    }
                    className="border p-1 rounded"
                  >
                    <option value="TODO">TODO</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="COMPLETED">COMPLETED</option>
                  </select>

                  {/* ✅ Submit Work button */}
                  <button
                    onClick={() =>
                      (window.location.href = `/intern/submit/${task.id}`)
                    }
                    className="bg-blue-600 text-white px-3 py-1 rounded"
                  >
                    Submit Work
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
