import 'dotenv/config'
import express, { Request, Response, NextFunction } from 'express'
import createError from 'http-errors'
import cookieParser from 'cookie-parser'
import logger from 'morgan'
import session from 'express-session'
import cors from 'cors'
import passport from './config/passport.js'
import { errorHandler } from './middleware/errorHandler.js'

// ルーターのインポート
import userRouter from './routes/user.js'
import bookRouter from './routes/book.js'
import adminRouter from './routes/admin.js'
import searchRouter from './routes/search.js'

const app = express()

// CORS設定
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}))

// 基本ミドルウェア
app.use(logger('dev'))
app.use(express.json())
app.use(express.urlencoded({ extended: false }))
app.use(cookieParser())

// セッション設定
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'your-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7日間
    },
  })
)

// Passport初期化
app.use(passport.initialize())
app.use(passport.session())

// ルーティング
app.use('/user', userRouter)
app.use('/book', bookRouter)
app.use('/admin', adminRouter)
app.use('/search', searchRouter)

// ヘルスチェック
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' })
})

// 404エラー
app.use((req: Request, res: Response, next: NextFunction) => {
  next(createError(404))
})

// エラーハンドラー
app.use(errorHandler)

export default app