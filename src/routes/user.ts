import { Router } from 'express'
import * as userController from '../controllers/userController.js'
import { isAuthenticated } from '../middleware/auth.js'

const router = Router()

router.post('/register', userController.register)
router.post('/login', userController.login)
router.post('/logout', isAuthenticated, userController.logout)
router.get('/history', isAuthenticated, userController.getHistory)
router.put('/change', isAuthenticated, userController.changeName)


export default router
