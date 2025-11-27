import { User } from '../generated/prisma'

declare global {
  namespace Express {
    interface User {
      id: string
      email: string
      name: string
      isAdmin: boolean
    }
  }
}

export {}