import passport from 'passport'
import { Strategy as LocalStrategy } from 'passport-local'
import argon2 from 'argon2'
import { prisma } from './database.js'

passport.use(
  new LocalStrategy(
    {
      usernameField: 'email',
      passwordField: 'password',
    },
    async (email, password, done) => {
      try {
        const user = await prisma.user.findUnique({
          where: { email, isDeleted: false },
        })

        if (!user) {
          return done(null, false, { message: 'メールアドレスまたはパスワードが正しくありません' })
        }

        const isPasswordValid = await argon2.verify(user.password, password)

        if (!isPasswordValid) {
          return done(null, false, { message: 'メールアドレスまたはパスワードが正しくありません' })
        }

        return done(null, {
          id: user.id,
          email: user.email,
          name: user.name,
          isAdmin: user.isAdmin,
        })
      } catch (error) {
        return done(error)
      }
    }
  )
)

passport.serializeUser((user, done) => {
  done(null, user.id)
})

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id, isDeleted: false },
    })

    if (!user) {
      return done(null, false)
    }

    done(null, {
      id: user.id,
      email: user.email,
      name: user.name,
      isAdmin: user.isAdmin,
    })
  } catch (error) {
    done(error)
  }
})

export default passport