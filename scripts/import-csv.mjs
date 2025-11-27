import { PrismaClient } from '../src/generated/prisma/index.js'
import argon2 from 'argon2'
import { parse } from 'csv-parse/sync'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const prisma = new PrismaClient()

async function main() {
    console.log('🌱 CSVデータからインポート開始...\n')

    try {
        // =====================================
        // 1. ユーザーの作成
        // =====================================
        console.log('👤 ユーザーを作成中...')

        // 既存ユーザーを削除
        await prisma.user.deleteMany()

        const adminPassword = await argon2.hash('admin123')
        const admin = await prisma.user.create({
            data: {
                email: 'admin@example.com',
                name: '管理者',
                password: adminPassword,
                isAdmin: true,
            },
        })
        console.log('  ✓ 管理者ユーザー:', admin.email)

        const userPassword = await argon2.hash('password123')
        const user = await prisma.user.create({
            data: {
                email: 'user@example.com',
                name: 'テストユーザー',
                password: userPassword,
                isAdmin: false,
            },
        })
        console.log('  ✓ 一般ユーザー:', user.email)
        console.log()

        // =====================================
        // 2. 著者のインポート
        // =====================================
        console.log('📖 著者をインポート中...')

        // 既存データを削除
        await prisma.author.deleteMany()

        const authorCsvPath = join(__dirname, '../data/書籍初期データ - author.csv')
        const authorCsvContent = readFileSync(authorCsvPath, 'utf-8')
        const authorRecords = parse(authorCsvContent, {
            columns: true,
            skip_empty_lines: true,
            trim: true,
            bom: true, // BOM対応
        })

        const authorMap = new Map() // CSV id -> DB id のマッピング

        for (const record of authorRecords) {
            const csvId = record.id
            const authorName = record.name

            if (!authorName || !csvId) {
                console.log('  ⚠️  スキップ（データ不足）:', record)
                continue
            }

            const author = await prisma.author.create({
                data: {
                    id: csvId, // CSVのIDをそのまま使用
                    name: authorName.trim(),
                },
            })
            authorMap.set(csvId, author.id)
            console.log('  ✓', author.name, `(${csvId})`)
        }
        console.log(`  合計: ${authorMap.size}件\n`)

        // =====================================
        // 3. 出版社のインポート
        // =====================================
        console.log('🏢 出版社をインポート中...')

        // 既存データを削除
        await prisma.publisher.deleteMany()

        const publisherCsvPath = join(__dirname, '../data/書籍初期データ - publisher.csv')
        const publisherCsvContent = readFileSync(publisherCsvPath, 'utf-8')
        const publisherRecords = parse(publisherCsvContent, {
            columns: true,
            skip_empty_lines: true,
            trim: true,
            bom: true,
        })

        const publisherMap = new Map() // CSV id -> DB id のマッピング

        for (const record of publisherRecords) {
            const csvId = record.id
            const publisherName = record.name

            if (!publisherName || !csvId) {
                console.log('  ⚠️  スキップ（データ不足）:', record)
                continue
            }

            const publisher = await prisma.publisher.create({
                data: {
                    id: csvId, // CSVのIDをそのまま使用
                    name: publisherName.trim(),
                },
            })
            publisherMap.set(csvId, publisher.id)
            console.log('  ✓', publisher.name, `(${csvId})`)
        }
        console.log(`  合計: ${publisherMap.size}件\n`)

        // =====================================
        // 4. 書籍のインポート
        // =====================================
        console.log('📚 書籍をインポート中...')

        // 既存データを削除
        await prisma.book.deleteMany()

        const bookCsvPath = join(__dirname, '../data/書籍初期データ - book.csv')
        const bookCsvContent = readFileSync(bookCsvPath, 'utf-8')
        const bookRecords = parse(bookCsvContent, {
            columns: true,
            skip_empty_lines: true,
            trim: true,
            bom: true,
        })

        let successCount = 0
        let skipCount = 0

        for (const record of bookRecords) {
            const isbn = record.isbn
            const title = record.title
            const authorId = record.author_id
            const publisherId = record.publisher_id
            const publicationYear = record.publication_year
            const publicationMonth = record.publication_month

            // 必須項目のチェック
            if (!isbn || !title || !authorId || !publisherId || !publicationYear || !publicationMonth) {
                console.log('  ⚠️  スキップ（必須項目不足）:', record)
                skipCount++
                continue
            }

            // 著者が存在するか確認
            if (!authorMap.has(authorId)) {
                console.log(`  ⚠️  スキップ（著者IDが見つかりません）: ${title} - ${authorId}`)
                skipCount++
                continue
            }

            // 出版社が存在するか確認
            if (!publisherMap.has(publisherId)) {
                console.log(`  ⚠️  スキップ（出版社IDが見つかりません）: ${title} - ${publisherId}`)
                skipCount++
                continue
            }

            // ISBNを数値に変換（ハイフンを除去）
            const isbnNumber = isbn.toString().replace(/-/g, '')

            // 出版月を数値に変換
            const month = parseInt(publicationMonth, 10)
            if (month < 1 || month > 12) {
                console.log(`  ⚠️  スキップ（無効な月）: ${title} - ${publicationMonth}月`)
                skipCount++
                continue
            }

            try {
                const book = await prisma.book.create({
                    data: {
                        isbn: BigInt(isbnNumber),
                        title: title.trim(),
                        authorId,
                        publisherId,
                        publicationYear: parseInt(publicationYear, 10),
                        publicationMonth: month,
                    },
                })
                console.log(`  ✓ ${book.title} (ISBN: ${isbnNumber})`)
                successCount++
            } catch (error) {
                console.log(`  ❌ エラー: ${title} - ${error.message}`)
                skipCount++
            }
        }

        console.log(`  成功: ${successCount}件`)
        console.log(`  スキップ: ${skipCount}件\n`)

        // =====================================
        // 5. サマリー
        // =====================================
        console.log('✅ インポート完了！\n')
        console.log('--- データベースの状態 ---')
        console.log(`ユーザー: ${await prisma.user.count()}件`)
        console.log(`著者: ${await prisma.author.count()}件`)
        console.log(`出版社: ${await prisma.publisher.count()}件`)
        console.log(`書籍: ${await prisma.book.count()}件\n`)

        console.log('--- ログイン情報 ---')
        console.log('管理者:')
        console.log('  Email: admin@example.com')
        console.log('  Password: admin123\n')
        console.log('一般ユーザー:')
        console.log('  Email: user@example.com')
        console.log('  Password: password123')

    } catch (error) {
        console.error('エラーが発生しました:', error)
        throw error
    }
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })