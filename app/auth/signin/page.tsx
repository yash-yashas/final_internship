"use client"

import { signIn } from "next-auth/react"
import { useState } from "react"

export default function SignIn() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Step 1: Try sign-in without redirect
    const res = await signIn("credentials", { 
      email, 
      password, 
      redirect: false 
    })

    if (!res?.error) {
      // Step 2: Fetch session
      const sessionRes = await fetch("/api/auth/session")
      const sessionData = await sessionRes.json()

      // Step 3: Store user ID locally
      if (sessionData?.user?.id) {
        localStorage.setItem("userId", sessionData.user.id)
      }

      // Step 4: Redirect to homepage (or dashboard)
      window.location.href = "/"
    } else {
      alert("Invalid credentials")
    }
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md">
        <h1 className="text-xl mb-4">Sign In</h1>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border p-2 mb-4 w-full"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border p-2 mb-4 w-full"
        />
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
          Sign In
        </button>
        <p className="mt-4 text-sm text-center">
  Don’t have an account?{" "}
  <a href="/auth/register" className="text-blue-600 hover:underline">Register</a>
</p>

      </form>
    </div>
  )
}
