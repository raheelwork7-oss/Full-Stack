require('dotenv').config()

const cors = require('cors')
const express = require('express')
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
  const status = error.status || (isClientError ? 400 : 500)

  if (status >= 500) {
    console.error(error)
  }

  res.status(status).json({
    error: status >= 500 ? 'Internal server error.' : error.message,
  })
})

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is required. Add it to Backend/.env.')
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