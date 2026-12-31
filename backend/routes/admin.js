
const express = require('express')
const db = require('../config/db')
const { verifyToken, allowRoles } = require('../middleware/auth')

const router = express.Router()

// Admin-only access
router.use(verifyToken, allowRoles('admin'))

// GET Admin Dashboard Statistics
router.get('/dashboard', async (req, res) => {
  try {
    const queries = {
      students: `SELECT COUNT(*) AS total FROM users WHERE role = 'student'`,
      companies: `SELECT COUNT(*) AS total FROM users WHERE role = 'company'`,
      offers: `SELECT COUNT(*) AS total FROM offer_letters`,
      recommendations: `SELECT COUNT(*) AS total FROM recommendation_letters`,
      reports: `SELECT COUNT(*) AS total FROM weekly_reports`,
      pendingRecommendations: `SELECT COUNT(*) AS total FROM recommendation_requests WHERE status = 'Pending'`,
      pendingLeaves: `SELECT COUNT(*) AS total FROM leave_applications WHERE status = 'Pending'`,
      pendingReports: `SELECT COUNT(*) AS total FROM weekly_reports WHERE status = 'Pending'`,
      approvedReports: `SELECT COUNT(*) AS total FROM weekly_reports WHERE status = 'Approved'`,
      verifiedAttendance: `SELECT COUNT(*) AS total FROM attendance WHERE verification_status = 'Verified'`
    }

    const results = {}

    for (const [key, query] of Object.entries(queries)) {
      const [rows] = await db.query(query)
      results[key] = rows[0].total
    }

    res.json({
      success: true,
      dashboard: results
    })

  } catch (error) {
    console.error('ADMIN DASHBOARD ERROR:', error)

    res.status(500).json({
      success: false,
      message: 'Failed to load admin dashboard'
    })
  }
})


// GET All Weekly Reports for Admin
router.get('/weekly-reports', async (req, res) => {
  try {
    const [reports] = await db.query(`
      SELECT
        wr.id,
        wr.student_id AS studentId,
        u.name AS studentName,
        u.email AS studentEmail,
        wr.week_number AS week,
        wr.start_date AS startDate,
        wr.end_date AS endDate,
        wr.hours,
        wr.tasks,
        wr.skills,
        wr.challenges,
        wr.next_week_plan AS nextWeekPlan,
        wr.file_name AS fileName,
        wr.status,
        wr.feedback,
        wr.submitted_at AS submittedAt
      FROM weekly_reports wr
      INNER JOIN users u ON wr.student_id = u.id
      ORDER BY wr.submitted_at DESC
    `)

    res.json({
      success: true,
      reports
    })

  } catch (error) {
    console.error('ADMIN WEEKLY REPORTS ERROR:', error)

    res.status(500).json({
      success: false,
      message: 'Failed to fetch weekly reports'
    })
  }
})


// GET All Registered Companies
router.get('/companies', async (req, res) => {
  try {
    const [companies] = await db.query(`
      SELECT
        u.id,
        u.name,
        u.email,
        c.address,
        (
          SELECT COUNT(*)
          FROM offer_letters ol
          WHERE LOWER(ol.company_name) = LOWER(u.name)
        ) AS offers
      FROM users u
      LEFT JOIN companies c
        ON LOWER(c.email) = LOWER(u.email)
      WHERE u.role = 'company'
      ORDER BY u.name ASC
    `)

    res.json({
      success: true,
      companies
    })

  } catch (error) {
    console.error('ADMIN COMPANIES ERROR:', error)

    res.status(500).json({
      success: false,
      message: 'Failed to fetch registered companies'
    })
  }
})

// GET All Registered Students for Admin
router.get('/students', async (req, res) => {
  try {
    const [students] = await db.query(`
      SELECT
        u.id,
        u.name,
        u.email,
        sp.roll_no AS rollNo,
        sp.department,
        sp.semester,
        sp.phone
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
    console.error('ADMIN STUDENTS ERROR:', error)

    res.status(500).json({
      success: false,
      message: 'Failed to fetch registered students'
    })
  }
})


// GET Internship Monitoring Data for Admin
router.get('/monitoring', async (req, res) => {
  try {
    // Internship Offers
    const [offers] = await db.query(`
      SELECT
        ol.id,
        ol.student_id AS studentId,
        COALESCE(ol.student_name, u.name) AS studentName,
        ol.company_name AS companyName,
        ol.position,
        ol.start_date AS startDate,
        ol.end_date AS endDate,
        ol.status
      FROM offer_letters ol
      LEFT JOIN users u ON ol.student_id = u.id
      ORDER BY ol.created_at DESC
    `)

    // Attendance Records
    const [attendance] = await db.query(`
      SELECT
        a.id,
        u.name AS studentName,
        a.attendance_date AS attendanceDate,
        a.check_in AS checkIn,
        a.check_out AS checkOut,
        a.status,
        a.verification_status AS verificationStatus,
        CASE
          WHEN a.check_in IS NOT NULL AND a.check_out IS NOT NULL
          THEN ROUND(TIMESTAMPDIFF(SECOND, a.check_in, a.check_out) / 3600, 2)
          ELSE 0
        END AS workingHours
      FROM attendance a
      LEFT JOIN users u ON a.student_id = u.id
      ORDER BY a.attendance_date DESC
    `)

    // Weekly Reports
    const [reports] = await db.query(`
      SELECT
        wr.id,
        u.name AS studentName,
        wr.week_number AS week,
        wr.hours,
        wr.status,
        wr.submitted_at AS submittedAt
      FROM weekly_reports wr
      LEFT JOIN users u ON wr.student_id = u.id
      ORDER BY wr.submitted_at DESC
    `)

    res.json({
      success: true,
      offers,
      attendance,
      reports
    })

  } catch (error) {
    console.error('ADMIN MONITORING ERROR:', error)

    res.status(500).json({
      success: false,
      message: 'Failed to load internship monitoring data'
    })
  }
})


// GET Recent System Activity for Admin
router.get('/activity', async (req, res) => {
  try {
    const [activities] = await db.query(`
      SELECT
        id,
        user_id AS userId,
        user_name AS userName,
        user_role AS userRole,
        activity_type AS activityType,
        description,
        created_at AS createdAt
      FROM system_activity
      ORDER BY created_at DESC
      LIMIT 10
    `)

    res.json({
      success: true,
      activities
    })

  } catch (error) {
    console.error('ADMIN ACTIVITY ERROR:', error)

    res.status(500).json({
      success: false,
      message: 'Failed to fetch recent system activity'
    })
  }
})


module.exports = router
