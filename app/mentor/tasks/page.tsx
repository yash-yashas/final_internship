"use client"

import { useState, useEffect } from "react"

type Task = {
  id: string
  title: string
  description: string
  status: string
  intern?: {
    id: string
    name: string
    email: string
  }
}

export default function MentorTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [internId, setInternId] = useState("")
  const [interns, setInterns] = useState<any[]>([])

  const userId = typeof window !== "undefined" ? localStorage.getItem("userId") : null

  useEffect(() => {
    if (userId) {
      fetch(`/api/tasks/mentor?userId=${userId}`)
        .then(res => res.json())
        .then(data => {
          setTasks(data)
          setLoading(false)
        })

      fetch("/api/users/interns")
        .then(res => res.json())
        .then(data => setInterns(data))
    }
  }, [userId])

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch("/api/tasks/mentor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, mentorId: userId, internId }),
    })
    const newTask = await res.json()
    setTasks(prev => [newTask, ...prev])
    setTitle("")
    setDescription("")
    setInternId("")
  }

  const handleStatusChange = async (taskId: string, status: string) => {
    await fetch("/api/tasks/mentor", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, status }),
    })
    setTasks(prev =>
      prev.map(task =>
        task.id === taskId ? { ...task, status } : task
      )
    )
  }

  if (loading) return <p className="p-4">Loading...</p>

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Mentor Dashboard</h1>

      {/* Create Task Form */}
      <form onSubmit={handleCreateTask} className="mb-6 p-4 border rounded bg-gray-100">
        <h2 className="text-lg font-semibold mb-2">Assign New Task</h2>
        <input
          type="text"
          placeholder="Task Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border p-2 w-full mb-2"
          required
        />
        <textarea
          placeholder="Task Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="border p-2 w-full mb-2"
          required
        />
        <select
          value={internId}
          onChange={(e) => setInternId(e.target.value)}
          className="border p-2 w-full mb-2"
          required
        >
          <option value="">Select Intern</option>
          {interns.map((intern: any) => (
            <option key={intern.id} value={intern.id}>
              {intern.name} ({intern.email})
            </option>
          ))}
        </select>
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
          Create Task
        </button>
      </form>

      {/* Task List */}
      <table className="w-full border">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2 border">Title</th>
            <th className="p-2 border">Description</th>
            <th className="p-2 border">Intern</th>
            <th className="p-2 border">Status</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task: any) => (
            <tr key={task.id}>
              <td className="p-2 border">{task.title}</td>
              <td className="p-2 border">{task.description}</td>
              <td className="p-2 border">
                {task.intern?.name} ({task.intern?.email})
              </td>
              <td className="p-2 border">
                <select
                  value={task.status}
                  onChange={(e) => handleStatusChange(task.id, e.target.value)}
                  className="border p-1"
                >
                  <option value="TODO">TODO</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
