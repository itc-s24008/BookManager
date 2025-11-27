import { Request, Response, NextFunction } from 'express'
import { prisma } from '../config/database.ts'

const ITEMS_PER_PAGE = 5

export const getBookList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // パラメータがない場合は '1' をデフォルトに
    const page = parseInt(req.params.page || '1', 10)

    if (page < 1 || isNaN(page)) {
      return res.status(400).json({ message: '無効なページ番号です' })
    }

    const skip = (page - 1) * ITEMS_PER_PAGE

    const [books, totalCount] = await Promise.all([
      prisma.book.findMany({
        where: {
          isDeleted: false,
        },
        include: {
          author: {
            select: {
              name: true,
            },
          },
        },
        orderBy: [
          { publicationYear: 'desc' },
          { publicationMonth: 'desc' },
        ],
        skip,
        take: ITEMS_PER_PAGE,
      }),
      prisma.book.count({
        where: {
          isDeleted: false,
        },
      }),
    ])

    const lastPage = Math.ceil(totalCount / ITEMS_PER_PAGE)

    const formattedBooks = books.map((book) => ({
      isbn: Number(book.isbn),
      title: book.title,
      author: {
        name: book.author.name,
      },
      publication_year_month: `${book.publicationYear}年${book.publicationMonth}月`,
    }))

    res.status(200).json({
      current: page,
      last_page: lastPage,
      books: formattedBooks,
    })
  } catch (error) {
    next(error)
  }
}

export const getBookDetail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const isbn = BigInt(req.params.isbn)

    const book = await prisma.book.findUnique({
      where: {
        isbn,
        isDeleted: false,
      },
      include: {
        author: {
          select: {
            name: true,
          },
        },
        publisher: {
          select: {
            name: true,
          },
        },
      },
    })

    if (!book) {
      return res.status(404).json({ message: '書籍が見つかりません' })
    }

    res.status(200).json({
      isbn: Number(book.isbn),
      title: book.title,
      author: {
        name: book.author.name,
      },
      publisher: {
        name: book.publisher.name,
      },
      publication_year_month: `${book.publicationYear}年${book.publicationMonth}月`,
    })
  } catch (error) {
    next(error)
  }
}

export const rentalBook = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: '認証が必要です' })
    }

    const { book_id } = req.body

    if (!book_id) {
      return res.status(400).json({ message: '書籍IDは必須です' })
    }

    const isbn = BigInt(book_id)

    const book = await prisma.book.findUnique({
      where: {
        isbn,
        isDeleted: false,
      },
    })

    if (!book) {
      return res.status(404).json({ message: '書籍が存在しません' })
    }

    const existingRental = await prisma.rentalLog.findFirst({
      where: {
        bookIsbn: isbn,
        returnedDate: null,
      },
    })

    if (existingRental) {
      return res.status(409).json({ message: '既に貸出中です' })
    }

    const checkoutDate = new Date()
    const dueDate = new Date(checkoutDate)
    dueDate.setDate(dueDate.getDate() + 7)

    const rentalLog = await prisma.rentalLog.create({
      data: {
        bookIsbn: isbn,
        userId: req.user.id,
        checkoutDate,
        dueDate,
      },
    })

    res.status(200).json({
      id: rentalLog.id,
      checkout_date: rentalLog.checkoutDate,
      due_date: rentalLog.dueDate,
    })
  } catch (error) {
    next(error)
  }
}

export const returnBook = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: '認証が必要です' })
    }

    const { id } = req.body

    if (!id) {
      return res.status(400).json({ message: '貸出IDは必須です' })
    }

    const rentalLog = await prisma.rentalLog.findUnique({
      where: { id },
    })

    if (!rentalLog) {
      return res.status(404).json({ message: '存在しない貸出記録です' })
    }

    if (rentalLog.userId !== req.user.id) {
      return res.status(403).json({ message: '他のユーザの貸出書籍です' })
    }

    if (rentalLog.returnedDate) {
      return res.status(400).json({ message: '既に返却済みです' })
    }

    const returnedDate = new Date()

    const updatedLog = await prisma.rentalLog.update({
      where: { id },
      data: { returnedDate },
    })

    res.status(200).json({
      id: updatedLog.id,
      returned_date: updatedLog.returnedDate,
    })
  } catch (error) {
    next(error)
  }
}