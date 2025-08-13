import { NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"
import prisma from "@/lib/prisma"

const MAX_RETRIES = 3
const RETRY_DELAY_MS = 1000

async function callAIModelWithRetry(model: any, prompt: string, retries = MAX_RETRIES): Promise<string> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const result = await model.generateContent([prompt])
      return result.response.text()
    } catch (error) {
      console.warn(`AI model attempt ${attempt} failed`, error)

      if (attempt === retries) {
        throw new Error("AI model is currently unavailable after multiple attempts.")
      }

      // Wait before retrying
      await new Promise(res => setTimeout(res, RETRY_DELAY_MS))
    }
  }
  throw new Error("Unreachable") // Fallback, shouldn't occur
}

export async function POST(req: Request) {
  try {
    const { submissionId } = await req.json()

    if (!submissionId) {
      return NextResponse.json({ error: "Submission ID is required" }, { status: 400 })
    }

    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
      include: { task: true, user: true }
    })

    if (!submission) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 })
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string)
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

    const prompt = `
You are reviewing an intern's work for a remote internship.

Task Title: ${submission.task.title}
Task Description: ${submission.task.description}
Intern Submission: ${submission.content}

Please provide a concise and constructive review.
Mention strengths, weaknesses, and suggestions for improvement.
Use a professional but encouraging tone.
    `.trim()

    const aiReview = await callAIModelWithRetry(model, prompt)

    await prisma.submission.update({
      where: { id: submissionId },
      data: { aiReview }
    })

    return NextResponse.json({ aiReview })
  } catch (error: any) {
    console.error("AI review generation failed:", error)
    return NextResponse.json(
      { error: error.message || "Failed to generate AI review" },
      { status: 500 }
    )
  }
}
