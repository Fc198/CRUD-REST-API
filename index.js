const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const passport = require('passport')
const LocalStrategy = require('passport-local').Strategy
const { getUsers, getUserById, createUser, updateUser, deleteUser } = require('./queries')

const app = express()
const port = 3000

// Security + core middleware
app.use(cors())
app.use(helmet())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Passport Local strategy (demo; replace with real DB check)
passport.use(new LocalStrategy(
  async function (username, password, done) {
    try {
      // TODO: Replace with DB lookup + password verification
      if (username === 'admin' && password === 'secret') {
        return done(null, { id: 1, username: 'admin', role: 'admin' })
      }
      if (username === 'user' && password === 'secret') {
        return done(null, { id: 2, username: 'user', role: 'user' })
      }
      return done(null, false, { message: 'Invalid credentials' })
    } catch (err) {
      return done(err)
    }
  }
))
app.use(passport.initialize())

// Authorization helpers
function isAdmin(req, res, next) {
  if (req.user && req.user.role === 'admin') return next()
  return res.status(403).json({ message: 'Permission denied' })
}

// Health/root route
app.get('/', (req, res) => {
  res.json({ info: 'Node.js, Express, and Postgres API' })
})

// Auth routes (stateless demo: returns user; issue a JWT here in real apps)
app.post('/login',
  passport.authenticate('local', { session: false }),
  (req, res) => {
    res.json({ user: req.user })
  }
)

// Example protected routes
app.get('/admin',
  passport.authenticate('local', { session: false }),
  isAdmin,
  (req, res) => {
    res.json({ message: 'Welcome, admin!' })
  }
)

// Users routes wired to Postgres handlers
app.get('/users', getUsers)
app.get('/users/:id', getUserById)
app.post('/users', createUser)
app.put('/users/:id', updateUser)
app.delete('/users/:id', deleteUser)

// Error handler last
app.use((err, req, res, next) => {
  console.error('Error:', err.message)
  res.status(500).send('Internal Server Error')
})

// Start server last
app.listen(port, () => {
  console.log(`App running on port ${port}.`)
})
