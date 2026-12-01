require('dotenv').config()

const cors = require('cors')
const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')

const app = express()
const PORT = Number(process.env.PORT) || 5000

const transactionSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  product: { type: String, required: true, trim: true },
  date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  amount: { type: Number, required: true, min: 0.01 },
  status: {
    type: String,
    enum: ['Completed', 'Pending', 'Refunded'],
    required: true,
  },
}, { timestamps: true })

const Transaction = mongoose.model('Transaction', transactionSchema)

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 200 },
  phone: { type: String, required: true, trim: true, maxlength: 50 },
  address: { type: String, required: true, trim: true, maxlength: 500 },
}, { timestamps: true })

const usersDatabase = mongoose.connection.useDb('Users')
const User = usersDatabase.model('User', userSchema, 'details')

const authUserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    maxlength: 200,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    unique: true,
  },
  passwordHash: { type: String, required: true, select: false },
}, { timestamps: true })

const AuthUser = usersDatabase.model('AuthUser', authUserSchema, 'user-info')

function createAuthToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: '1d' })
}

function serializeAuthUser(user) {
  return { id: user._id.toString(), name: user.name, email: user.email }
}

function requireAuth(req, res, next) {
  const authorization = req.get('authorization') || ''
  const [scheme, token] = authorization.split(' ')

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Sign in to continue.' })
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    if (typeof payload.sub !== 'string') {
      return res.status(401).json({ error: 'Your session is invalid. Please sign in again.' })
    }
    req.authUserId = payload.sub
    next()
  } catch {
    res.status(401).json({ error: 'Your session is invalid or expired. Please sign in again.' })
  }
}

function getTransactionFields(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    const error = new Error('A transaction object is required.')
    error.status = 400
    throw error
  }

  return {
    name: body.name,
    email: body.email,
    product: body.product,
    date: body.date,
    amount: body.amount,
    status: body.status,
  }
}

function getUserFields(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    const error = new Error('A user object is required.')
    error.status = 400
    throw error
  }

  return {
    name: body.name,
    email: body.email,
    phone: body.phone,
    address: body.address,
  }
}

app.use(cors())
app.use(express.json())

app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password } = req.body || {}
  const normalizedName = typeof name === 'string' ? name.trim() : ''
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''

  if (!normalizedName || normalizedName.length > 100) {
    return res.status(400).json({ error: 'Enter a name between 1 and 100 characters.' })
  }
  if (normalizedEmail.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ error: 'Enter a valid email address.' })
  }
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({ error: 'Password must be at least 8 characters and no more than 72 bytes.' })
  }

  const passwordHash = await bcrypt.hash(password, 12)
  const user = await AuthUser.create({ name: normalizedName, email: normalizedEmail, passwordHash })
  res.status(201).json({
    data: { user: serializeAuthUser(user), token: createAuthToken(user._id.toString()) },
  })
})

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {}
  if (
    typeof email !== 'string'
    || typeof password !== 'string'
    || Buffer.byteLength(password, 'utf8') > 72
  ) {
    return res.status(400).json({ error: 'Enter your email and password.' })
  }

  const user = await AuthUser.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash')
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Email or password is incorrect.' })
  }

  res.json({
    data: { user: serializeAuthUser(user), token: createAuthToken(user._id.toString()) },
  })
})

app.get('/api/auth/me', requireAuth, async (req, res) => {
  const user = await AuthUser.findById(req.authUserId)
  if (!user) {
    return res.status(401).json({ error: 'Your account could not be found. Please sign in again.' })
  }
  res.json({ data: serializeAuthUser(user) })
})

app.use('/api/transactions', requireAuth)
app.use('/api/users', requireAuth)

app.get('/api/transactions', async (req, res) => {
  const transactions = await Transaction.find().sort({ createdAt: -1 })
  res.json({ data: transactions })
})

app.post('/api/transactions', async (req, res) => {
  const transaction = await Transaction.create(getTransactionFields(req.body))
  res.status(201).json({ data: transaction })
})

app.put('/api/transactions/:id', async (req, res) => {
  const transaction = await Transaction.findByIdAndUpdate(
    req.params.id,
    getTransactionFields(req.body),
    { new: true, runValidators: true, strict: 'throw' },
  )

  if (!transaction) {
    return res.status(404).json({ error: 'Transaction not found.' })
  }

  res.json({ data: transaction })
})

app.delete('/api/transactions/:id', async (req, res) => {
  const transaction = await Transaction.findByIdAndDelete(req.params.id)

  if (!transaction) {
    return res.status(404).json({ error: 'Transaction not found.' })
  }

  res.status(204).end()
})

app.get('/api/users', async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 })
  res.json({ data: users })
})

app.post('/api/users', async (req, res) => {
  const user = await User.create(getUserFields(req.body))
  res.status(201).json({ data: user })
})

app.put('/api/users/:id', async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    getUserFields(req.body),
    { new: true, runValidators: true, strict: 'throw' },
  )

  if (!user) {
    return res.status(404).json({ error: 'User not found.' })
  }

  res.json({ data: user })
})

app.delete('/api/users/:id', async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id)

  if (!user) {
    return res.status(404).json({ error: 'User not found.' })
  }

  res.status(204).end()
})

app.use((error, req, res, next) => {
  const isClientError = error.name === 'ValidationError'
    || error.name === 'CastError'
    || error.type === 'entity.parse.failed'
    || error.name === 'StrictModeError'
  const status = error.code === 11000 ? 409 : error.status || (isClientError ? 400 : 500)

  if (status >= 500) {
    console.error(error)
  }

  res.status(status).json({
    error: status >= 500
      ? 'Internal server error.'
      : error.code === 11000
        ? 'An account with this email already exists.'
        : error.message,
  })
})

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is required. Add it to Backend/.env.')
  process.exit(1)
}

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET must be set to a secret of at least 32 characters in Backend/.env.')
  process.exit(1)
}

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API server listening on port ${PORT}`)
    })
  })
  .catch((error) => {
    console.error('Could not connect to MongoDB:', error.message)
    process.exit(1)
  })