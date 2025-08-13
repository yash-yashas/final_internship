"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

export default function SubmitTaskPage() {
  const params = useParams() as { taskId: string }
  const router = useRouter()
  const [task, setTask] = useState<{ id: string; title: string; description: string } | null>(null)
  const [content, setContent] = useState("")

  const userId =
    typeof window !== "undefined" ? localStorage.getItem("userId") : null

  useEffect(() => {
    if (!params?.taskId) return
    fetch(`/api/tasks/${params.taskId}`)
      .then((res) => res.json())
      .then((data) => setTask(data))
  }, [params?.taskId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) return alert("User not found (localStorage userId missing)")

    const res = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        taskId: params.taskId,
        userId,
        content,
      }),
    })

    if (res.ok) {
      alert("Submission successful!")
      router.push("/intern/tasks")
    } else {
      const err = await res.json().catch(() => ({}))
      alert(err?.error || "Error submitting task")
    }
  }

  if (!task) return <p className="p-4">Loading...</p>

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h1 className="text-xl font-bold mb-2">Submit Work</h1>
      <p className="mb-4">
        <span className="font-semibold">{task.title}</span> — {task.description}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          placeholder="Enter your work here (link, code, explanation...)"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="border p-2 w-full h-40 rounded"
          required
        />
        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          Submit
        </button>
      </form>
    </div>
  )
}
