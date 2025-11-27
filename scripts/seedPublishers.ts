import { prisma } from '../src/config/database.js'
import fs from 'fs'
import path from 'path'
import csv from 'csv-parser'
import { fileURLToPath } from 'url'

// ESM用の __dirname を作成
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

async function main() {
  const filePath = path.join(__dirname, '../data/書籍初期データ - publisher.csv')
  const publishers: any[] = []

  fs.createReadStream(filePath)
    .pipe(csv())
    .on('data', (row) => {
      publishers.push({
        id: row.id,
        name: row.name,
        isDeleted: false,
      })
    })
    .on('end', async () => {
      for (const p of publishers) {
        await prisma.publisher.upsert({
          where: { id: p.id },
          update: { name: p.name, isDeleted: false },
          create: p,
        })
      }
      console.log('Publisher seeding completed.')
      process.exit(0)
    })
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
