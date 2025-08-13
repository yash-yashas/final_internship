"use client"
import { useEffect, useState } from "react"
import { Dialog } from "@headlessui/react"

export default function MentorSubmissionsPage() {
  const [submissions, setSubmissions] = useState<any[]>([])
  const [selectedReview, setSelectedReview] = useState<string>("")
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    fetch("/api/submissions")
      .then(res => res.json())
      .then(data => setSubmissions(data))
  }, [])

  const generateAIReview = async (submissionId: string) => {
    const res = await fetch("/api/ai-review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submissionId })
    })

    if (res.ok) {
      const data = await res.json()
      setSelectedReview(data.aiReview)
      setIsOpen(true)
      setSubmissions(prev =>
        prev.map(s =>
          s.id === submissionId ? { ...s, aiReview: data.aiReview } : s
        )
      )
    } else {
      alert("Failed to generate AI review")
    }
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Mentor - Submissions</h1>

      {submissions.map(sub => (
        <div key={sub.id} className="border p-4 mb-4 rounded bg-white shadow">
          <h2 className="text-lg font-semibold">{sub.task.title}</h2>
          <p className="text-gray-600 mb-2">{sub.task.description}</p>
          <p className="mb-2"><strong>Intern:</strong> {sub.user.name}</p>
          <p className="mb-4"><strong>Submission:</strong> {sub.content}</p>

          <div className="flex gap-2">
            <button
              onClick={() => generateAIReview(sub.id)}
              className="bg-purple-500 text-white px-3 py-1 rounded"
            >
              Generate AI Review
            </button>

            {sub.aiReview && (
              <button
                onClick={() => {
                  setSelectedReview(sub.aiReview)
                  setIsOpen(true)
                }}
                className="bg-blue-500 text-white px-3 py-1 rounded"
              >
                View AI Review
              </button>
            )}
          </div>
        </div>
      ))}

      {/* AI Review Modal */}
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div className="fixed inset-0 bg-black/50" aria-hidden="true" />
        <div className="relative bg-white rounded p-6 max-w-lg mx-auto shadow-lg">
          <Dialog.Title className="text-lg font-bold mb-4">AI Review</Dialog.Title>
          <p className="whitespace-pre-wrap">{selectedReview}</p>
          <div className="mt-4 flex justify-end">
            <button
              onClick={() => setIsOpen(false)}
              className="bg-gray-300 px-3 py-1 rounded"
            >
              Close
            </button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
