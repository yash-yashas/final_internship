import bcrypt from "bcrypt"
import { prisma } from "../lib/prisma"

async function main() {
  const hashedPassword = await bcrypt.hash("password123", 10)

  const user = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@example.com",
      password: hashedPassword,
      role: "ADMIN",
    },
  })

  console.log("✅ Test user created:", user)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
