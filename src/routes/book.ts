import { Router } from 'express'
import type { Router as RouterType } from 'express'
import * as bookController from '../controllers/bookController.ts'
import { isAuthenticated } from '../middleware/auth.ts'

const router: RouterType = Router()

// Express 5では :param? の構文が使えないため、2つのルートに分ける
router.get('/list', bookController.getBookList)
router.get('/list/:page', bookController.getBookList)
router.get('/detail/:isbn', bookController.getBookDetail)
router.post('/rental', isAuthenticated, bookController.rentalBook)
router.put('/return', isAuthenticated, bookController.returnBook)

export default router