"use client"
import { useEffect, useState } from "react"
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts"

export default function AdminAnalytics() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    fetch("/api/analytics")
      .then(res => res.json())
      .then(setData)
  }, [])

  if (!data) return <p>Loading...</p>

  const taskData = [
    { name: "Completed", value: data.completedTasks },
    { name: "Remaining", value: data.totalTasks - data.completedTasks }
  ]
  const COLORS = ["#4CAF50", "#FF9800"]

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Admin Analytics</h1>
      <p>Total Tasks: {data.totalTasks}</p>
      <p>Active Interns: {data.activeInterns}</p>

      <div style={{ width: "400px", height: "300px" }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={taskData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
              label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
            >
              {taskData.map((entry, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
