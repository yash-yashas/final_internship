"use client"
import { useEffect, useState } from "react"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts"

export default function MentorAnalytics() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    fetch("/api/analytics")
      .then(res => res.json())
      .then(setData)
  }, [])

  if (!data) return <p>Loading...</p>

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Mentor Analytics</h1>
      <p>Pending Tasks: {data.pending}</p>
      <p>Completed Tasks: {data.completed}</p>

      <div style={{ width: "100%", height: "300px" }}>
        <ResponsiveContainer>
          <BarChart data={data.internPerformance}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="completed" fill="#4CAF50" />
            <Bar dataKey="pending" fill="#FF9800" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
