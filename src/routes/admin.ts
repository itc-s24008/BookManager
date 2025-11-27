import { Router } from 'express'
import type { Router as RouterType } from 'express'
import * as adminController from '../controllers/adminController.ts'
import { isAdmin } from '../middleware/auth.ts'

const router: RouterType = Router()

// 管理者権限チェック
router.use(isAdmin)

// ======== 著者 ========
router.get('/author', adminController.getAuthors)
router.post('/author', adminController.createAuthor)
router.put('/author', adminController.updateAuthor)
router.delete('/author', adminController.deleteAuthor)

// ======== 出版社 ========
router.get('/publisher', adminController.getPublishers)
router.post('/publisher', adminController.createPublisher)
router.put('/publisher', adminController.updatePublisher)
router.delete('/publisher', adminController.deletePublisher)

// ======== 書籍 ========
router.get('/book', adminController.getBooks)
router.post('/book', adminController.createBook)
router.put('/book', adminController.updateBook)
router.delete('/book', adminController.deleteBook)

export default router
