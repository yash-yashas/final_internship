import bcrypt from "bcrypt"
import { prisma } from "../lib/prisma"

async function main() {
  const hashedPassword = await bcrypt.hash("password123", 10)

  const user = await prisma.user.create({
    data: {
      name: "Mentor User",
      email: "mentor@example.com",
      password: hashedPassword,
      role: "MENTOR",
    },
  })

  console.log("✅ Mentor user created:", user)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
