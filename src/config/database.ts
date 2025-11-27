import { PrismaClient } from '../generated/prisma/index.js'

export const prisma = new PrismaClient()

// アプリケーション終了時にPrisma接続をクローズ
process.on('beforeExit', async () => {
  await prisma.$disconnect()
})