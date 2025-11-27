import { Router } from 'express'
import * as searchController from '../controllers/searchController.js'

const router = Router()

router.post('/author', searchController.searchAuthor)
router.post('/publisher', searchController.searchPublisher)

export default router