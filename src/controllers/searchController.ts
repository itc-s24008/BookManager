import { Request, Response, NextFunction } from 'express'
import { prisma } from '../config/database.ts'

export const searchAuthor = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // クエリパラメータまたはボディから取得
    const keyword = req.query.keyword as string || req.body.keyword

    if (!keyword) {
      return res.status(400).json({ message: '検索ワードは必須です' })
    }

    const authors = await prisma.author.findMany({
      where: {
        name: {
          contains: keyword,
        },
        isDeleted: false,
      },
      select: {
        id: true,
        name: true,
      },
    })

    res.status(200).json({ authors })
  } catch (error) {
    next(error)
  }
}

export const searchPublisher = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // クエリパラメータまたはボディから取得
    const keyword = req.query.keyword as string || req.body.keyword

    if (!keyword) {
      return res.status(400).json({ message: '検索ワードは必須です' })
    }

    const publishers = await prisma.publisher.findMany({
      where: {
        name: {
          contains: keyword,
        },
        isDeleted: false,
      },
      select: {
        id: true,
        name: true,
      },
    })

    res.status(200).json({ publishers })
  } catch (error) {
    next(error)
  }
}