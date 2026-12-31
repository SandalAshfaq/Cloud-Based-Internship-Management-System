
const express = require('express')
const router = express.Router()
const db = require('../config/db')
const { verifyToken, allowRoles } = require('../middleware/auth')

router.use(verifyToken, allowRoles('teacher'))

// ========================================
// TEACHER ACTIVITY LOGGER
// ========================================

const logTeacherActivity = async (
  userId,
  activityType,
  description
) => {
  try {
    const [users] = await db.query(
      'SELECT name FROM users WHERE id = ? AND role = ?',
      [userId, 'teacher']
    )

    if (!users.length) return

    await db.query(`
      INSERT INTO system_activity
      (user_id, user_name, user_role, activity_type, description)
      VALUES (?, ?, ?, ?, ?)
    `, [
      userId,
      users[0].name,
      'teacher',
      activityType,
      description
    ])
  } catch (error) {
    console.error('TEACHER ACTIVITY LOG ERROR:', error)
  }
}


// ========================================
// RECOMMENDATION REQUESTS
// ========================================

// Get all recommendation requests
router.get('/recommendations', async (req, res) => {
  try {
    const [requests] = await db.query(`
      SELECT r.*,
        s.name AS studentName,
        s.email AS studentEmail,
        t.name AS teacherName
      FROM recommendation_requests r
      JOIN users s ON r.student_id = s.id
      LEFT JOIN users t ON r.teacher_id = t.id
      WHERE r.teacher_id = ?
      ORDER BY r.created_at DESC
    `, [req.user.id])

    res.json({ success: true, requests })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
})


// Approve or reject recommendation
router.put('/recommendations/:id', async (req, res) => {
  try {
    const { status, feedback } = req.body

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      })
    }

    const [result] = await db.query(`
      UPDATE recommendation_requests
      SET status = ?, feedback = ?
      WHERE id = ? AND teacher_id = ? AND status = 'Pending'
    `, [status, feedback || null, req.params.id, req.user.id])

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: 'Pending request not found'
      })
    }

    await logTeacherActivity(
      req.user.id,
      `Recommendation ${status}`,
      `Teacher ${status.toLowerCase()} a student recommendation request`
    )

    res.json({ success: true, message: `Request ${status}` })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
})


// ========================================
// WEEKLY REPORT REVIEW
// ========================================

// Get all student weekly reports
router.get('/weekly-reports', async (req, res) => {
  try {
    const [reports] = await db.query(`
      SELECT
        w.id,
        w.student_id AS studentId,
        u.name AS studentName,
        u.email AS studentEmail,
        w.week_number AS week,
        w.start_date AS startDate,
        w.end_date AS endDate,
        w.hours,
        w.tasks,
        w.skills,
        w.challenges,
        w.next_week_plan AS nextWeekPlan,
        w.file_name AS fileName,
        w.file_data AS fileData,
        w.status,
        w.feedback,
        w.submitted_at AS submittedAt
      FROM weekly_reports w
      JOIN users u ON w.student_id = u.id
      ORDER BY w.submitted_at DESC
    `)

    res.json({
      success: true,
      reports
    })
  } catch (error) {
    console.error('FETCH WEEKLY REPORTS ERROR:', error)

    res.status(500).json({
      success: false,
      message: error.message
    })
  }
})


// Approve or reject weekly report
router.put('/weekly-reports/:id', async (req, res) => {
  try {
    const { status, feedback } = req.body

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      })
    }

    if (status === 'Rejected' && !feedback?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Feedback is required for rejection'
      })
    }

    const [result] = await db.query(`
      UPDATE weekly_reports
      SET status = ?, feedback = ?
      WHERE id = ? AND status = 'Pending'
    `, [
      status,
      feedback?.trim() || null,
      req.params.id
    ])

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: 'Pending weekly report not found'
      })
    }

    await logTeacherActivity(
      req.user.id,
      `Weekly Report ${status}`,
      `Teacher ${status.toLowerCase()} a student weekly report`
    )

    res.json({
      success: true,
      message: `Weekly report ${status.toLowerCase()} successfully`
    })
  } catch (error) {
    console.error('UPDATE WEEKLY REPORT ERROR:', error)

    res.status(500).json({
      success: false,
      message: error.message
    })
  }
})


// ========================================
// OFFER LETTER VERIFICATION
// ========================================

// Get all company-submitted offer letters
router.get('/offer-letters', async (req, res) => {
  try {
    const [offers] = await db.query(`
      SELECT
        o.id,
        o.student_id AS studentId,
        o.company_name AS companyName,
        o.student_name AS studentName,
        o.student_email AS studentEmail,
        o.position,
        o.supervisor,
        o.supervisor_email AS supervisorEmail,
        o.start_date AS startDate,
        o.end_date AS endDate,
        o.stipend,
        o.internship_type AS internshipType,
        o.company_address AS companyAddress,
        o.file_name AS fileName,
        o.file_data AS fileData,
        o.status,
        o.created_at AS submittedAt
      FROM offer_letters o
      ORDER BY o.created_at DESC
    `)

    res.json({ success: true, offers })
  } catch (error) {
    console.error('FETCH OFFER LETTERS ERROR:', error)
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
})


// Verify or reject an offer letter
router.put('/offer-letters/:id', async (req, res) => {
  try {
    const { status, feedback } = req.body

    if (!['Verified', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      })
    }

    const [result] = await db.query(`
      UPDATE offer_letters
      SET status = ?
      WHERE id = ? AND status = 'Pending'
    `, [status, req.params.id])

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: 'Pending offer letter not found'
      })
    }

    await logTeacherActivity(
      req.user.id,
      `Offer Letter ${status}`,
      `Teacher ${status.toLowerCase()} a company-submitted offer letter`
    )

    res.json({
      success: true,
      message: `Offer letter ${status.toLowerCase()} successfully`
    })
  } catch (error) {
    console.error('VERIFY OFFER LETTER ERROR:', error)
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
})

// ========================================
// STUDENT MANAGEMENT
// ========================================

// Get all registered students with their internship progress
router.get('/students', async (req, res) => {
  try {
    const [students] = await db.query(`
      SELECT
        u.id AS studentId,
        u.name,
        u.email,

        sp.roll_no AS rollNo,
        sp.phone,
        sp.department,
        sp.semester,
        sp.address,
        sp.skills,
        sp.cv_file AS cvFile,

        (
          SELECT COUNT(*)
          FROM weekly_reports w
          WHERE w.student_id = u.id
        ) AS totalReports,

        (
          SELECT COUNT(*)
          FROM weekly_reports w
          WHERE w.student_id = u.id
          AND w.status = 'Approved'
        ) AS approvedReports,

        (
          SELECT COUNT(*)
          FROM attendance a
          WHERE a.student_id = u.id
          AND a.status = 'Present'
        ) AS presentDays,

        (
          SELECT COUNT(*)
          FROM offer_letters o
          WHERE o.student_id = u.id
          AND o.status = 'Verified'
        ) AS verifiedOffers,

        (
          SELECT COUNT(*)
          FROM recommendation_requests r
          WHERE r.student_id = u.id
        ) AS totalRecommendations

      FROM users u
      LEFT JOIN student_profiles sp
        ON sp.user_id = u.id

      WHERE u.role = 'student'
      ORDER BY u.name ASC
    `)

    res.json({
      success: true,
      students
    })

  } catch (error) {
    console.error('TEACHER FETCH STUDENTS ERROR:', error)

    res.status(500).json({
      success: false,
      message: error.message
    })
  }
})

// ========================================
// ATTENDANCE VERIFICATION
// ========================================

// Get attendance of ALL registered students
router.get('/attendance', async (req, res) => {
  try {
    const [records] = await db.query(`
      SELECT
        a.id,
        a.student_id AS studentId,
        u.name AS studentName,
        u.email AS studentEmail,
        a.attendance_date AS attendanceDate,
        a.check_in AS checkIn,
        a.check_out AS checkOut,
        a.check_in_location AS checkInLocation,
        a.check_out_location AS checkOutLocation,
        a.status,
        a.verification_status AS verificationStatus,
        a.verified_at AS verifiedAt
      FROM attendance a
      INNER JOIN users u ON a.student_id = u.id
      WHERE u.role = 'student'
      ORDER BY a.attendance_date DESC, a.id DESC
    `)

    res.json({
      success: true,
      records
    })
  } catch (error) {
    console.error('TEACHER FETCH ATTENDANCE ERROR:', error)

    res.status(500).json({
      success: false,
      message: 'Failed to fetch student attendance'
    })
  }
})


// Verify or reject student attendance
router.put('/attendance/:id', async (req, res) => {
  try {
    const { status } = req.body

    if (!['Verified', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification status'
      })
    }

    const [result] = await db.query(`
      UPDATE attendance
      SET
        verification_status = ?,
        verified_at = NOW()
      WHERE id = ?
        AND verification_status = 'Pending'
        AND student_id IN (
          SELECT id FROM users WHERE role = 'student'
        )
    `, [status, req.params.id])

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: 'Pending attendance record not found'
      })
    }

    // Record teacher activity
    await logTeacherActivity(
      req.user.id,
      `Attendance ${status}`,
      `Teacher ${status.toLowerCase()} a student attendance record`
    )

    res.json({
      success: true,
      message: `Attendance ${status.toLowerCase()} successfully`
    })
  } catch (error) {
    console.error('TEACHER UPDATE ATTENDANCE ERROR:', error)

    res.status(500).json({
      success: false,
      message: 'Failed to update attendance verification'
    })
  }
})
module.exports = router
