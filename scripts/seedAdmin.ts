import { prisma } from '../src/config/database.js'
import argon2 from 'argon2'

async function main() {
  const email = 'admin@example.com'
  const password = 'adminpass'
  const hashedPassword = await argon2.hash(password)

  await prisma.user.upsert({
    where: { email },
    update: { password: hashedPassword, isAdmin: true },
    create: {
      email,
      name: '管理者',
      password: hashedPassword,
      isAdmin: true,
    },
  })

  console.log('管理者ユーザ作成完了')
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
