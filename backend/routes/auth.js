
const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const db = require('../config/db')

const router = express.Router()

// Save activity without interrupting the main operation
const logActivity = async (userId, userName, userRole, activityType, description) => {
  try {
    await db.query(
      `INSERT INTO system_activity
      (user_id, user_name, user_role, activity_type, description)
      VALUES (?, ?, ?, ?, ?)`,
      [userId, userName, userRole, activityType, description]
    )
  } catch (error) {
    console.error('ACTIVITY LOG ERROR:', error)
  }
}

// Register user
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      })
    }

    if (!['student', 'teacher', 'company'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid registration role'
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters'
      })
    }

    const [existing] = await db.query(
      'SELECT id FROM users WHERE email = ?',
      [email.trim().toLowerCase()]
    )

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered'
      })
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const [result] = await db.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name.trim(), email.trim().toLowerCase(), passwordHash, role]
    )

    // Record registration activity
    const roleName = role.charAt(0).toUpperCase() + role.slice(1)

    await logActivity(
      result.insertId,
      name.trim(),
      role,
      'User Registration',
      `${roleName} registered successfully`
    )

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      userId: result.insertId
    })

  } catch (error) {
    console.error(error)

    res.status(500).json({
      success: false,
      message: 'Registration failed'
    })
  }
})

// Login user
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body

    if (!email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Email, password and role are required'
      })
    }

    const [users] = await db.query(
      'SELECT * FROM users WHERE email = ? AND role = ?',
      [email.trim().toLowerCase(), role]
    )

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email, password or role'
      })
    }

    const user = users[0]

    const passwordMatch = await bcrypt.compare(
      password,
      user.password_hash
    )

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email, password or role'
      })
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    )

    // Record login activity
    const roleName =
      user.role.charAt(0).toUpperCase() + user.role.slice(1)

    await logActivity(
      user.id,
      user.name,
      user.role,
      'User Login',
      `${roleName} logged in`
    )

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })

  } catch (error) {
    console.error(error)

    res.status(500).json({
      success: false,
      message: 'Login failed'
    })
  }
})

module.exports = router
