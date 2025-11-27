import { Request, Response, NextFunction } from 'express'
import argon2 from 'argon2'
import { prisma } from '../config/database.js'
import passport from '../config/passport.js'

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, name, password } = req.body

    if (!email || !name || !password) {
      return res.status(400).json({ reason: 'メールアドレス、名前、パスワードは必須です' })
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return res.status(400).json({ reason: 'このメールアドレスは既に登録されています' })
    }

    const hashedPassword = await argon2.hash(password)

    await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
      },
    })

    res.status(200).json({ message: '登録が完了しました' })
  } catch (error) {
    next(error)
  }
}

export const login = (req: Request, res: Response, next: NextFunction) => {
  passport.authenticate('local', (err: Error, user: Express.User, info: { message: string }) => {
    if (err) {
      return next(err)
    }

    if (!user) {
      return res.status(401).json({ message: info.message || '認証に失敗しました' })
    }

    req.logIn(user, (err) => {
      if (err) {
        return next(err)
      }
      return res.status(200).json({ message: 'ok' })
    })
  })(req, res, next)
}

export const logout = (req: Request, res: Response, next: NextFunction) => {
  req.logout((err) => {
    if (err) {
      return next(err)
    }
    res.status(200).json({ message: 'ログアウトしました' })
  })
}

export const getHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: '認証が必要です' })
    }

    const rentalLogs = await prisma.rentalLog.findMany({
      where: {
        userId: req.user.id,
      },
      include: {
        book: {
          select: {
            isbn: true,
            title: true,
          },
        },
      },
      orderBy: {
        checkoutDate: 'desc',
      },
    })

    const history = rentalLogs.map((log) => ({
      id: log.id,
      book: {
        isbn: Number(log.book.isbn),
        name: log.book.title,
      },
      checkout_date: log.checkoutDate,
      due_date: log.dueDate,
      returned_date: log.returnedDate,
    }))

    res.status(200).json({ history })
  } catch (error) {
    next(error)
  }
}

export const changeName = async (req: Request, res: Response) => {
  try {
    const { name } = req.body
    const userId = req.user!.id

    if (!name) {
      return res.status(400).json({ reason: '名前が必要です' })
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { name }
    })

    return res.json({ message: '更新しました', name: updated.name })

  } catch (error) {
    console.error(error)
    return res.status(400).json({ reason: '更新できませんでした' })
  }
}
