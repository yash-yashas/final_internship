// scripts/create-intern-user.ts
import bcrypt from "bcrypt"
import { prisma } from "../lib/prisma"

async function main() {
  const hashedPassword = await bcrypt.hash("password123", 10)

  const user = await prisma.user.create({
    data: {
      name: "Intern User",
      email: "intern@example.com",
      password: hashedPassword,
      role: "INTERN",
    },
  })

  console.log("✅ Intern user created:", user)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
