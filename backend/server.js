
const express = require('express')
const cors = require('cors')
require('dotenv').config()

const db = require('./config/db')
const authRoutes = require('./routes/auth')
const studentRoutes = require('./routes/student')
const teacherRoutes = require('./routes/teacher')
const companyRoutes = require('./routes/company')
const adminRoutes = require('./routes/admin')

const app = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/student', studentRoutes)
app.use('/api/teacher', teacherRoutes)
app.use('/api/company', companyRoutes)
app.use('/api/admin', adminRoutes)

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'University Internship Management System API is running!'
  })
})

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'Backend is healthy'
  })
})

app.get('/api/db-test', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT DATABASE() AS databaseName')

    res.json({
      success: true,
      message: 'MySQL database connected successfully!',
      database: rows[0].databaseName
    })
  } catch (error) {
    console.error(error.message)

    res.status(500).json({
      success: false,
      message: 'Database connection failed'
    })
  }
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
