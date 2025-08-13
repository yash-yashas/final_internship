"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Legend
} from "recharts"

export default function Dashboard() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    fetch("/api/analytics")
      .then(res => res.json())
      .then(setData)
  }, [])

  if (!data) return <p>Loading...</p>

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Dashboard ({data.role})</h1>

      {/* Navigation */}
      <nav className="mb-6 space-x-4">
        {data.role === "ADMIN" && (
          <>
            <Link href="/admin/users" className="text-blue-600">Manage Users</Link>
            <Link href="/admin/tasks" className="text-blue-600">Manage Tasks</Link>
          </>
        )}
        {data.role === "MENTOR" && (
          <>
            <Link href="/mentor/tasks" className="text-blue-600">Assigned Tasks</Link>
            <Link href="/mentor/resources" className="text-blue-600">Resources</Link>
          </>
        )}
        {data.role === "INTERN" && (
          <>
            <Link href="/intern/tasks" className="text-blue-600">My Tasks</Link>
            <Link href="/intern/submissions" className="text-blue-600">Submissions</Link>
          </>
        )}
      </nav>

      {/* Role-specific Analytics */}
      {data.role === "ADMIN" && (
        <>
          <p>Total Tasks: {data.totalTasks}</p>
          <p>Active Interns: {data.activeInterns}</p>
          <div style={{ width: "400px", height: "300px" }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={[
                    { name: "Completed", value: data.completedTasks },
                    { name: "Remaining", value: data.totalTasks - data.completedTasks }
                  ]}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                >
                  <Cell fill="#4CAF50" />
                  <Cell fill="#FF9800" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

      {data.role === "MENTOR" && (
        <>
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
        </>
      )}

      {data.role === "INTERN" && (
        <>
          <p>My Tasks: {data.totalTasks}</p>
          <p>Completed: {data.completedTasks}</p>
          <p>
            Progress: {((data.completedTasks / data.totalTasks) * 100 || 0).toFixed(0)}%
          </p>
        </>
      )}
    </div>
  )
}
