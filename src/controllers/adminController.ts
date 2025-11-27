import { Request, Response, NextFunction } from 'express'
import { prisma } from '../config/database.ts'

// ==================== 著者管理 ====================
export const createAuthor = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name } = req.body
    if (!name) return res.status(400).json({ message: '著者名は必須です' })

    const author = await prisma.author.create({ data: { name } })
    res.status(200).json({ id: author.id, name: author.name })
  } catch (error) {
    next(error)
  }
}

export const updateAuthor = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, name } = req.body
    if (!id || !name) return res.status(400).json({ message: '著者IDと著者名は必須です' })

    const author = await prisma.author.findUnique({ where: { id } })
    if (!author || author.isDeleted) return res.status(400).json({ message: '著者が見つかりません' })

    const updatedAuthor = await prisma.author.update({ where: { id }, data: { name } })
    res.status(200).json({ id: updatedAuthor.id, name: updatedAuthor.name })
  } catch (error) {
    next(error)
  }
}

export const deleteAuthor = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.body
    if (!id) return res.status(400).json({ message: '著者IDは必須です' })

    const author = await prisma.author.findUnique({ where: { id } })
    if (!author || author.isDeleted) return res.status(400).json({ message: '著者が見つかりません' })

    await prisma.author.update({ where: { id }, data: { isDeleted: true } })
    res.status(200).json({ message: '削除しました' })
  } catch (error) {
    next(error)
  }
}

export const getAuthors = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authors = await prisma.author.findMany({
      where: { isDeleted: false },
      select: { id: true, name: true },
    })
    res.status(200).json({ authors })
  } catch (error) {
    next(error)
  }
}

// ==================== 出版社管理 ====================
export const createPublisher = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name } = req.body
    if (!name) return res.status(400).json({ message: '出版社名は必須です' })

    const publisher = await prisma.publisher.create({ data: { name } })
    res.status(200).json({ id: publisher.id, name: publisher.name })
  } catch (error) {
    next(error)
  }
}

export const updatePublisher = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, name } = req.body
    if (!id || !name) return res.status(400).json({ message: '出版社IDと出版社名は必須です' })

    const publisher = await prisma.publisher.findUnique({ where: { id } })
    if (!publisher || publisher.isDeleted) return res.status(400).json({ message: '出版社が見つかりません' })

    const updatedPublisher = await prisma.publisher.update({ where: { id }, data: { name } })
    res.status(200).json({ id: updatedPublisher.id, name: updatedPublisher.name })
  } catch (error) {
    next(error)
  }
}

export const deletePublisher = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.body
    if (!id) return res.status(400).json({ message: '出版社IDは必須です' })

    const publisher = await prisma.publisher.findUnique({ where: { id } })
    if (!publisher || publisher.isDeleted) return res.status(400).json({ message: '出版社が見つかりません' })

    await prisma.publisher.update({ where: { id }, data: { isDeleted: true } })
    res.status(200).json({ message: '削除しました' })
  } catch (error) {
    next(error)
  }
}

export const getPublishers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const publishers = await prisma.publisher.findMany({
      where: { isDeleted: false },
      select: { id: true, name: true },
    })
    res.status(200).json({ publishers })
  } catch (error) {
    next(error)
  }
}

// ==================== 書籍管理 ====================
export const createBook = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { isbn, title, author_id, publisher_id, publication_year, publication_month } = req.body
    if (!isbn || !title || !author_id || !publisher_id || !publication_year || !publication_month) {
      return res.status(400).json({ message: '全ての項目は必須です' })
    }

    if (publication_month < 1 || publication_month > 12) {
      return res.status(400).json({ message: '出版月は1~12の範囲で指定してください' })
    }

    const existingBook = await prisma.book.findUnique({ where: { isbn: BigInt(isbn) } })
    if (existingBook) return res.status(400).json({ message: 'このISBNは既に登録されています' })

    await prisma.book.create({
      data: { isbn: BigInt(isbn), title, authorId: author_id, publisherId: publisher_id, publicationYear: publication_year, publicationMonth: publication_month },
    })

    res.status(200).json({ message: '登録しました' })
  } catch (error) {
    next(error)
  }
}

export const updateBook = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { isbn, title, author_id, publisher_id, publication_year, publication_month } = req.body
    if (!isbn || !title || !author_id || !publisher_id || !publication_year || !publication_month) {
      return res.status(400).json({ message: '全ての項目は必須です' })
    }

    if (publication_month < 1 || publication_month > 12) {
      return res.status(400).json({ message: '出版月は1~12の範囲で指定してください' })
    }

    const book = await prisma.book.findUnique({ where: { isbn: BigInt(isbn) } })
    if (!book || book.isDeleted) return res.status(400).json({ message: '書籍が見つかりません' })

    await prisma.book.update({
      where: { isbn: BigInt(isbn) },
      data: { title, authorId: author_id, publisherId: publisher_id, publicationYear: publication_year, publicationMonth: publication_month },
    })

    res.status(200).json({ message: '更新しました' })
  } catch (error) {
    next(error)
  }
}

export const deleteBook = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { isbn } = req.body
    if (!isbn) return res.status(400).json({ message: 'ISBNは必須です' })

    const book = await prisma.book.findUnique({ where: { isbn: BigInt(isbn) } })
    if (!book || book.isDeleted) return res.status(400).json({ message: '書籍が見つかりません' })

    await prisma.book.update({ where: { isbn: BigInt(isbn) }, data: { isDeleted: true } })
    res.status(200).json({ message: '削除しました' })
  } catch (error) {
    next(error)
  }
}

export const getBooks = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const books = await prisma.book.findMany({
      where: { isDeleted: false },
      include: {
        author: { select: { id: true, name: true } },
        publisher: { select: { id: true, name: true } },
      },
    })
    res.status(200).json({ books })
  } catch (error) {
    next(error)
  }
}
