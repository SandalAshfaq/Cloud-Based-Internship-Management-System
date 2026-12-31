
const express = require('express')
const router = express.Router()

const db = require('../config/db')
const { verifyToken, allowRoles } = require('../middleware/auth')

router.use(verifyToken, allowRoles('company'))

// GET recommendation letters submitted to this company
router.get('/recommendation-letters', async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT name FROM users WHERE id = ? AND role = ?',
      [req.user.id, 'company']
    )

    if (!users.length) {
      return res.status(404).json({
        success: false,
        message: 'Company account not found'
      })
    }

    const [letters] = await db.query(`
      SELECT
        id,
        request_id AS requestId,
        student_id AS studentId,
        student_name AS studentName,
        student_email AS studentEmail,
        roll_no AS rollNo,
        company_name AS companyName,
        file_name AS fileName,
        file_data AS fileData,
        submitted_at AS submittedAt
      FROM recommendation_letters
      WHERE LOWER(company_name) = LOWER(?)
      ORDER BY submitted_at DESC
    `, [users[0].name])

    res.json({ success: true, letters })
  } catch (error) {
    console.error(error)
    res.status(500).json({
      success: false,
      message: 'Unable to fetch recommendation letters'
    })
  }
})


 // ========================================
 // ATTENDANCE VERIFICATION
 // ========================================

// Get attendance records for company interns
router.get('/attendance', async (req, res) => {
  try {
    const [companyUsers] = await db.query(
      `SELECT name FROM users WHERE id = ? AND role = 'company'`,
      [req.user.id]
    )

    if (!companyUsers.length) {
      return res.status(404).json({
        success: false,
        message: 'Company account not found'
      })
    }

    const [records] = await db.query(`
      SELECT
        a.id,
        a.student_id AS studentId,
        s.name AS studentName,
        s.email AS studentEmail,
        a.attendance_date AS attendanceDate,
        a.check_in AS checkIn,
        a.check_out AS checkOut,
        a.check_in_location AS checkInLocation,
        a.check_out_location AS checkOutLocation,
        a.status,
        a.verification_status AS verificationStatus,
        a.verified_at AS verifiedAt
      FROM attendance a
      JOIN users s ON a.student_id = s.id
      JOIN offer_letters o ON o.student_id = a.student_id
      WHERE LOWER(o.company_name) = LOWER(?)
        AND o.status = 'Verified'
      ORDER BY a.attendance_date DESC
    `, [companyUsers[0].name])

    res.json({ success: true, records })
  } catch (error) {
    console.error('FETCH ATTENDANCE ERROR:', error)
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
})

// Verify or reject attendance
router.put('/attendance/:id', async (req, res) => {
  try {
    const { status } = req.body

    if (!['Verified', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification status'
      })
    }

    const [companyUsers] = await db.query(
      `SELECT name FROM users WHERE id = ? AND role = 'company'`,
      [req.user.id]
    )

    if (!companyUsers.length) {
      return res.status(404).json({
        success: false,
        message: 'Company account not found'
      })
    }

    const [result] = await db.query(`
      UPDATE attendance a
      JOIN offer_letters o ON o.student_id = a.student_id
      SET
        a.verification_status = ?,
        a.verified_at = NOW()
      WHERE a.id = ?
        AND LOWER(o.company_name) = LOWER(?)
        AND o.status = 'Verified'
        AND a.verification_status = 'Pending'
    `, [status, req.params.id, companyUsers[0].name])

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: 'Pending attendance record not found for your company'
      })
    }

    res.json({
      success: true,
      message: `Attendance ${status.toLowerCase()} successfully`
    })

  } catch (error) {
    console.error('ATTENDANCE VERIFICATION ERROR:', error)
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
})


// GENERATE AND SAVE OFFER LETTER
router.post('/offer-letters', async (req, res) => {
  try {
    const {
      studentEmail,
      position,
      supervisor,
      supervisorEmail,
      startDate,
      endDate,
      stipend,
      internshipType,
      companyAddress,
      fileName,
      fileData
    } = req.body

    if (
      !studentEmail ||
      !position ||
      !startDate ||
      !endDate ||
      !fileName ||
      !fileData
    ) {
      return res.status(400).json({
        success: false,
        message: 'Required offer letter details are missing'
      })
    }

    if (endDate < startDate) {
      return res.status(400).json({
        success: false,
        message: 'End date cannot be before start date'
      })
    }

    // Get logged-in company account
    const [users] = await db.query(
      `SELECT id, name, email
       FROM users
       WHERE id = ? AND role = 'company'`,
      [req.user.id]
    )

    if (!users.length) {
      return res.status(404).json({
        success: false,
        message: 'Company account not found'
      })
    }

    const companyUser = users[0]

    // Get matching company ID from companies table
    const [companies] = await db.query(
      `SELECT id, name
       FROM companies
       WHERE LOWER(email) = LOWER(?)`,
      [companyUser.email]
    )

    if (!companies.length) {
      return res.status(404).json({
        success: false,
        message: 'Company record not found in companies table'
      })
    }

    // Find registered student
    const [students] = await db.query(
      `SELECT id, name, email
       FROM users
       WHERE LOWER(email) = LOWER(?) AND role = 'student'`,
      [studentEmail.trim()]
    )

    if (!students.length) {
      return res.status(404).json({
        success: false,
        message: 'No registered student found with this email'
      })
    }

    const company = companies[0]
    const student = students[0]

    // Insert offer letter
    const [result] = await db.query(
      `INSERT INTO offer_letters (
        student_id,
        company_id,
        position,
        supervisor,
        start_date,
        end_date,
        stipend,
        status,
        file_name,
        file_data,
        company_name,
        student_name,
        student_email,
        internship_type,
        company_address,
        supervisor_email
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        student.id,
        company.id,
        position.trim(),
        supervisor || '',
        startDate,
        endDate,
        stipend ? Number(stipend) : 0,
        fileName,
        fileData,
        company.name,
        student.name,
        student.email,
        internshipType || 'On-site',
        companyAddress || '',
        supervisorEmail || ''
      ]
    )

    res.status(201).json({
      success: true,
      message: 'Offer letter saved successfully',
      offerLetterId: result.insertId
    })

  } catch (error) {
    console.error('OFFER LETTER ERROR:', error)

    res.status(500).json({
      success: false,
      message: error.message || 'Unable to save offer letter'
    })
  }
})


// ========================================
// COMPANY LEAVE REQUESTS
// ========================================

// GET leave requests for this company
router.get('/leave-requests', async (req, res) => {
  try {
    const [company] = await db.query(
      `SELECT name FROM users
       WHERE id = ? AND role = 'company'`,
      [req.user.id]
    )

    if (!company.length) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      })
    }

    const [requests] = await db.query(
      `SELECT
        l.id,
        l.student_id AS studentId,
        s.name AS studentName,
        s.email AS studentEmail,
        l.leave_type AS leaveType,
        l.start_date AS startDate,
        l.end_date AS endDate,
        l.reason,
        l.status,
        l.reviewed_at AS reviewedAt,
        l.created_at AS createdAt
       FROM leave_applications l
       JOIN users s ON s.id = l.student_id
       WHERE EXISTS (
         SELECT 1
         FROM offer_letters o
         WHERE o.student_id = l.student_id
         AND LOWER(o.company_name) = LOWER(?)
         AND o.status = 'Verified'
       )
       ORDER BY l.created_at DESC`,
      [company[0].name]
    )

    res.json({
      success: true,
      requests
    })

  } catch (error) {
    console.error('COMPANY LEAVE REQUEST ERROR:', error)
    res.status(500).json({
      success: false,
      message: 'Unable to fetch leave requests'
    })
  }
})

// APPROVE OR REJECT LEAVE REQUEST
router.put('/leave-requests/:id', async (req, res) => {
  try {
    const { status } = req.body

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid leave status'
      })
    }

    const [company] = await db.query(
      `SELECT name FROM users
       WHERE id = ? AND role = 'company'`,
      [req.user.id]
    )

    if (!company.length) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      })
    }

    const [result] = await db.query(
      `UPDATE leave_applications l
       SET l.status = ?, l.reviewed_at = NOW()
       WHERE l.id = ?
       AND l.status = 'Pending'
       AND EXISTS (
         SELECT 1
         FROM offer_letters o
         WHERE o.student_id = l.student_id
         AND LOWER(o.company_name) = LOWER(?)
         AND o.status = 'Verified'
       )`,
      [status, req.params.id, company[0].name]
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pending leave request not found for your company'
      })
    }

    res.json({
      success: true,
      message: `Leave request ${status.toLowerCase()} successfully`
    })
  } catch (error) {
    console.error('LEAVE STATUS UPDATE ERROR:', error)
    res.status(500).json({
      success: false,
      message: 'Unable to update leave request'
    })
  }
})

module.exports = router
