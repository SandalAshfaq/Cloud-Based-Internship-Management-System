const express = require('express')
const db = require('../config/db')
const { verifyToken, allowRoles } = require('../middleware/auth')

const router = express.Router()

router.use(verifyToken, allowRoles('student'))

// Save student activity in system_activity table
const logStudentActivity = async (userId, activityType, description) => {
  try {
    const [users] = await db.query(
      'SELECT name, role FROM users WHERE id = ?',
      [userId]
    )

    if (users.length === 0) return

    await db.query(
      `INSERT INTO system_activity
       (user_id, user_name, user_role, activity_type, description)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, users[0].name, users[0].role, activityType, description]
    )
  } catch (error) {
    // Activity logging must not interrupt the main student action.
    console.error('STUDENT ACTIVITY LOG ERROR:', error)
  }
}

// GET student profile
router.get('/profile', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT
        u.name,
        u.email,
        p.roll_no AS rollNo,
        p.phone,
        p.department,
        p.semester,
        p.address,
        p.skills,
        p.cv_file AS cvFile
       FROM users u
       LEFT JOIN student_profiles p ON p.user_id = u.id
       WHERE u.id = ?`,
      [req.user.id]
    )

    res.json({ success: true, profile: rows[0] })
  } catch (error) {
    console.error(error)
    res.status(500).json({
      success: false,
      message: 'Unable to load student profile'
    })
  }
})

// UPDATE student profile
router.put('/profile', async (req, res) => {
  try {
    const {
      name, email, rollNo, phone,
      department, semester, address, skills
    } = req.body

    if (!name || !email || !rollNo || !phone || !department || !semester) {
      return res.status(400).json({
        success: false,
        message: 'Please complete all required fields'
      })
    }

    await db.query(
      'UPDATE users SET name = ?, email = ? WHERE id = ?',
      [name.trim(), email.trim().toLowerCase(), req.user.id]
    )

    await db.query(
      `INSERT INTO student_profiles
        (user_id, roll_no, phone, department, semester, address, skills)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        roll_no = VALUES(roll_no),
        phone = VALUES(phone),
        department = VALUES(department),
        semester = VALUES(semester),
        address = VALUES(address),
        skills = VALUES(skills)`,
      [
        req.user.id,
        rollNo.trim(),
        phone.trim(),
        department.trim(),
        semester.trim(),
        address || '',
        skills || ''
      ]
    )

    await logStudentActivity(req.user.id, 'Profile Update', 'Student updated their profile')

    res.json({ success: true, message: 'Profile saved successfully' })
  } catch (error) {
    console.error(error)

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'This email or roll number is already registered'
      })
    }

    res.status(500).json({
      success: false,
      message: 'Unable to save student profile'
    })
  }
})

// GET registered teachers for recommendation form
router.get('/teachers', async (req, res) => {
  try {
    const [teachers] = await db.query(
      `SELECT id, name, email
       FROM users
       WHERE role = 'teacher'
       ORDER BY name`
    )

    res.json({ success: true, teachers })
  } catch (error) {
    console.error(error)
    res.status(500).json({
      success: false,
      message: 'Unable to load teachers'
    })
  }
})

// GET student's recommendation requests
router.get('/recommendations', async (req, res) => {
  try {
    const [requests] = await db.query(
      `SELECT
        r.id,
        r.company_name AS company,
        r.position,
        r.teacher_id AS teacherId,
        t.name AS teacher,
        r.start_date AS startDate,
        r.end_date AS endDate,
        r.purpose,
        r.status,
        r.feedback,
        r.created_at AS submittedAt
       FROM recommendation_requests r
       LEFT JOIN users t ON t.id = r.teacher_id
       WHERE r.student_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    )

    res.json({ success: true, requests })
  } catch (error) {
    console.error(error)
    res.status(500).json({
      success: false,
      message: 'Unable to load recommendation requests'
    })
  }
})

// CREATE recommendation request
router.post('/recommendations', async (req, res) => {
  try {
    const {
      company,
      position,
      teacherId,
      startDate,
      endDate,
      purpose
    } = req.body

    if (!company || !position || !teacherId ||
        !startDate || !endDate || !purpose) {
      return res.status(400).json({
        success: false,
        message: 'Please complete all recommendation fields'
      })
    }

    if (endDate < startDate) {
      return res.status(400).json({
        success: false,
        message: 'End date cannot be before start date'
      })
    }

    const [teachers] = await db.query(
      `SELECT id FROM users
       WHERE id = ? AND role = 'teacher'`,
      [teacherId]
    )

    if (teachers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Selected teacher does not exist'
      })
    }

    const [result] = await db.query(
      `INSERT INTO recommendation_requests
        (student_id, company_name, position, teacher_id,
         start_date, end_date, purpose)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        company.trim(),
        position.trim(),
        teacherId,
        startDate,
        endDate,
        purpose.trim()
      ]
    )

    await logStudentActivity(
      req.user.id,
      'Recommendation Request',
      `Student submitted a recommendation request for ${company.trim()}`
    )

    res.status(201).json({
      success: true,
      message: 'Recommendation request submitted successfully',
      requestId: result.insertId
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({
      success: false,
      message: 'Unable to submit recommendation request'
    })
  }
})
// CANCEL pending recommendation request
router.delete('/recommendations/:id', async (req, res) => {
  try {
    const [result] = await db.query(
      `DELETE FROM recommendation_requests
       WHERE id = ? AND student_id = ? AND status IN ('Pending', 'Rejected')`,
      [req.params.id, req.user.id]
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pending request not found or cannot be cancelled'
      })
    }

    await logStudentActivity(req.user.id, 'Recommendation Cancellation', 'Student cancelled a recommendation request')

    res.json({
      success: true,
      message: 'Recommendation request cancelled successfully'
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({
      success: false,
      message: 'Unable to cancel recommendation request'
    })
  }
})

// Submit approved university recommendation letter to company
router.post('/recommendation-letters', async (req, res) => {
  try {
    const {
      requestId,
      fileName,
      fileData
    } = req.body

    if (!requestId || !fileName || !fileData) {
      return res.status(400).json({
        success: false,
        message: 'Request ID, file name and PDF are required'
      })
    }

    // Verify that this request belongs to the logged-in student
    // and has been approved by the teacher
    const [requests] = await db.query(`
      SELECT
        r.id,
        r.company_name,
        u.id AS studentId,
        u.name AS studentName,
        u.email AS studentEmail,
        p.roll_no AS rollNo
      FROM recommendation_requests r
      JOIN users u ON u.id = r.student_id
      LEFT JOIN student_profiles p ON p.user_id = u.id
      WHERE r.id = ?
        AND r.student_id = ?
        AND r.status = 'Approved'
    `, [requestId, req.user.id])

    if (requests.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Approved recommendation request not found'
      })
    }

    const request = requests[0]

    const [result] = await db.query(`
      INSERT INTO recommendation_letters
      (
        request_id,
        student_id,
        company_name,
        student_name,
        student_email,
        roll_no,
        file_name,
        file_data
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      request.id,
      request.studentId,
      request.company_name,
      request.studentName,
      request.studentEmail,
      request.rollNo,
      fileName,
      fileData
    ])

    await logStudentActivity(
      req.user.id,
      'Recommendation Letter',
      `Student submitted a recommendation letter to ${request.company_name}`
    )

    res.status(201).json({
      success: true,
      message: 'Recommendation letter submitted to company successfully',
      letterId: result.insertId
    })

  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'This recommendation letter has already been submitted'
      })
    }

    console.error(error)

    res.status(500).json({
      success: false,
      message: 'Unable to submit recommendation letter'
    })
  }
})

// Get recommendation letters submitted by logged-in student
router.get('/recommendation-letters', async (req, res) => {
  try {
    const [letters] = await db.query(`
      SELECT
        id,
        request_id AS requestId,
        company_name AS companyName,
        file_name AS fileName,
        submitted_at AS submittedAt
      FROM recommendation_letters
      WHERE student_id = ?
      ORDER BY submitted_at DESC
    `, [req.user.id])

    res.json({
      success: true,
      letters
    })
  } catch (error) {
    console.error(error)

    res.status(500).json({
      success: false,
      message: 'Unable to fetch submitted letters'
    })
  }
})


// GET offer letters received by logged-in student
router.get('/offer-letters', async (req, res) => {
  try {
    const [offers] = await db.query(`
      SELECT
        id,
        company_name AS company,
        position,
        supervisor,
        supervisor_email AS supervisorEmail,
        start_date AS startDate,
        end_date AS endDate,
        stipend,
        internship_type AS internshipType,
        company_address AS address,
        file_name AS fileName,
        file_data AS fileData,
        status,
        created_at AS submittedAt
      FROM offer_letters
      WHERE student_id = ?
      ORDER BY created_at DESC
    `, [req.user.id])

    res.json({
      success: true,
      offers
    })
  } catch (error) {
    console.error(error)

    res.status(500).json({
      success: false,
      message: 'Unable to fetch offer letters'
    })
  }
})
// ========================================
// STUDENT ATTENDANCE
// ========================================

// GET student attendance records
router.get('/attendance', async (req, res) => {
  try {
    const [records] = await db.query(
      `SELECT
        id,
        attendance_date AS attendanceDate,
        check_in AS checkIn,
        check_out AS checkOut,
        check_in_location AS checkInLocation,
        check_out_location AS checkOutLocation,
        status,
        verification_status AS verificationStatus,
        verified_at AS verifiedAt
       FROM attendance
       WHERE student_id = ?
       ORDER BY attendance_date DESC`,
      [req.user.id]
    )

    res.json({
      success: true,
      records
    })
  } catch (error) {
    console.error('STUDENT ATTENDANCE ERROR:', error)
    res.status(500).json({
      success: false,
      message: 'Unable to fetch attendance records'
    })
  }
})

// STUDENT CHECK IN
router.post('/attendance/check-in', async (req, res) => {
  try {
    const { location } = req.body

    const [existing] = await db.query(
      `SELECT id, check_out
       FROM attendance
       WHERE student_id = ?
       AND attendance_date = CURDATE()`,
      [req.user.id]
    )

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'You have already checked in today'
      })
    }

    const [result] = await db.query(
      `INSERT INTO attendance
       (
         student_id,
         attendance_date,
         check_in,
         check_in_location,
         status,
         verification_status
       )
       VALUES (?, CURDATE(), NOW(), ?, 'Present', 'Pending')`,
      [req.user.id, location || 'Location not provided']
    )

    await logStudentActivity(req.user.id, 'Attendance Check-in', 'Student checked in for attendance')

    res.status(201).json({
      success: true,
      message: 'Check-in recorded successfully',
      attendanceId: result.insertId
    })
  } catch (error) {
    console.error('CHECK IN ERROR:', error)
    res.status(500).json({
      success: false,
      message: 'Unable to record check-in'
    })
  }
})

// STUDENT CHECK OUT
router.post('/attendance/check-out', async (req, res) => {
  try {
    const { location } = req.body

    const [existing] = await db.query(
      `SELECT id, check_out
       FROM attendance
       WHERE student_id = ?
       AND attendance_date = CURDATE()
       AND check_in IS NOT NULL
       LIMIT 1`,
      [req.user.id]
    )

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Please check in before checking out'
      })
    }

    if (existing[0].check_out) {
      return res.status(400).json({
        success: false,
        message: 'You have already checked out today'
      })
    }

    await db.query(
      `UPDATE attendance
       SET
         check_out = NOW(),
         check_out_location = ?
       WHERE id = ?`,
      [
        location || 'Location not provided',
        existing[0].id
      ]
    )

    await logStudentActivity(req.user.id, 'Attendance Check-out', 'Student checked out from attendance')

    res.json({
      success: true,
      message: 'Check-out recorded successfully'
    })
  } catch (error) {
    console.error('CHECK OUT ERROR:', error)
    res.status(500).json({
      success: false,
      message: 'Unable to record check-out'
    })
  }
})


// ========================================
// STUDENT LEAVE APPLICATIONS
// ========================================

// GET student leave applications
router.get('/leave-applications', async (req, res) => {
  try {
    const [applications] = await db.query(
      `SELECT
        id,
        leave_type AS leaveType,
        start_date AS startDate,
        end_date AS endDate,
        reason,
        status,
        reviewed_at AS reviewedAt,
        created_at AS createdAt
       FROM leave_applications
       WHERE student_id = ?
       ORDER BY created_at DESC`,
      [req.user.id]
    )

    res.json({
      success: true,
      applications
    })
  } catch (error) {
    console.error('STUDENT LEAVE FETCH ERROR:', error)
    res.status(500).json({
      success: false,
      message: 'Unable to fetch leave applications'
    })
  }
})

// SUBMIT LEAVE APPLICATION
router.post('/leave-applications', async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body

    const allowedTypes = [
      'Sick Leave',
      'Casual Leave',
      'Emergency Leave',
      'Other'
    ]

    if (!allowedTypes.includes(leaveType)) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid leave type'
      })
    }

    if (!startDate || !endDate || !reason?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all leave details'
      })
    }

    if (
      !/^\\d{4}-\\d{2}-\\d{2}$/.test(startDate) ||
      !/^\\d{4}-\\d{2}-\\d{2}$/.test(endDate) ||
      startDate > endDate
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please select valid leave dates'
      })
    }
        const [overlapping] = await db.query(
      `SELECT id
       FROM leave_applications
       WHERE student_id = ?
       AND status != 'Rejected'
       AND start_date <= ?
       AND end_date >= ?`,
      [req.user.id, endDate, startDate]
    )

    if (overlapping.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'A leave application already exists for these dates'
      })
    }

    const [result] = await db.query(
      `INSERT INTO leave_applications
       (student_id, leave_type, start_date, end_date, reason, status)
       VALUES (?, ?, ?, ?, ?, 'Pending')`,
      [
        req.user.id,
        leaveType,
        startDate,
        endDate,
        reason.trim()
      ]
    )

    await logStudentActivity(
      req.user.id,
      'Leave Application',
      `Student submitted a ${leaveType} application`
    )

    res.status(201).json({
      success: true,
      message: 'Leave application submitted successfully',
      applicationId: result.insertId
    })
  } catch (error) {
    console.error('STUDENT LEAVE SUBMIT ERROR:', error)
    res.status(500).json({
      success: false,
      message: 'Unable to submit leave application'
    })
  }
})

// CANCEL PENDING LEAVE APPLICATION
router.delete('/leave-applications/:id', async (req, res) => {
  try {
    const [result] = await db.query(
      `DELETE FROM leave_applications
       WHERE id = ?
       AND student_id = ?
       AND status = 'Pending'`,
      [req.params.id, req.user.id]
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pending leave application not found'
      })
    }

    await logStudentActivity(req.user.id, 'Leave Cancellation', 'Student cancelled a leave application')

    res.json({
      success: true,
      message: 'Leave application cancelled successfully'
    })
  } catch (error) {
    console.error('STUDENT LEAVE CANCEL ERROR:', error)
    res.status(500).json({
      success: false,
      message: 'Unable to cancel leave application'
    })
  }
})

// ================= WEEKLY REPORTS =================

// Get student's weekly reports
router.get('/weekly-reports', async (req, res) => {
  try {
    const [reports] = await db.query(
      `SELECT
        id,
        week_number AS week,
        start_date AS startDate,
        end_date AS endDate,
        hours,
        tasks,
        skills,
        challenges,
        next_week_plan AS nextWeekPlan,
        file_name AS fileName,
        file_data AS fileData,
        status,
        feedback,
        submitted_at AS submittedAt
      FROM weekly_reports
      WHERE student_id = ?
      ORDER BY week_number DESC`,
      [req.user.id]
    )

    res.json({ success: true, reports })
  } catch (error) {
    console.error('FETCH WEEKLY REPORTS ERROR:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weekly reports'
    })
  }
})


// Submit new weekly report
router.post('/weekly-reports', async (req, res) => {
  try {
    const {
      week,
      startDate,
      endDate,
      hours,
      tasks,
      skills,
      challenges,
      nextWeekPlan,
      fileName,
      fileData
    } = req.body

    if (
      !week || !startDate || !endDate ||
      hours === undefined || !tasks?.trim() || !skills?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please fill all required fields'
      })
    }

    if (
      Number(week) < 1 ||
      !Number.isFinite(Number(week)) ||
      Number(hours) <= 0 ||
      Number(hours) > 168
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid week number or working hours'
      })
    }

    if (new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({
        success: false,
        message: 'End date cannot be before start date'
      })
    }

    if (fileData && !fileName) {
      return res.status(400).json({
        success: false,
        message: 'File name is required'
      })
    }

    if (fileData && !fileData.startsWith('data:application/pdf;base64,')) {
      return res.status(400).json({
        success: false,
        message: 'Only PDF files are allowed'
      })
    }

    const [existing] = await db.query(
      `SELECT id FROM weekly_reports
       WHERE student_id = ? AND week_number = ?`,
      [req.user.id, week]
    )

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'A report for this week already exists'
      })
    }

    await db.query(
      `INSERT INTO weekly_reports
      (
        student_id, week_number, start_date, end_date,
        hours, tasks, skills, challenges, next_week_plan,
        file_name, file_data, status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
      [
        req.user.id,
        week,
        startDate,
        endDate,
        hours,
        tasks,
        skills,
        challenges || '',
        nextWeekPlan || '',
        fileName || null,
        fileData || null
      ]
    )

    await logStudentActivity(
      req.user.id,
      'Weekly Report Submission',
      `Student submitted weekly report for Week ${week}`
    )

    res.status(201).json({
      success: true,
      message: 'Weekly report submitted successfully'
    })
  } catch (error) {
    console.error('SUBMIT WEEKLY REPORT ERROR:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to submit weekly report'
    })
  }
})
// Update pending or rejected weekly report
router.put('/weekly-reports/:id', async (req, res) => {
  try {
    const { id } = req.params

    const {
      week,
      startDate,
      endDate,
      hours,
      tasks,
      skills,
      challenges,
      nextWeekPlan,
      fileName,
      fileData
    } = req.body

    // Validate required fields
    if (
      !week || !startDate || !endDate ||
      hours === undefined || !tasks?.trim() || !skills?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please fill all required fields'
      })
    }

    // Validate week and hours
    if (
      Number(week) < 1 ||
      !Number.isFinite(Number(week)) ||
      Number(hours) <= 0 ||
      Number(hours) > 168
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid week number or working hours'
      })
    }

    // Validate dates
    if (new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({
        success: false,
        message: 'End date cannot be before start date'
      })
    }

    // Validate PDF
    if (fileData && !fileData.startsWith('data:application/pdf;base64,')) {
      return res.status(400).json({
        success: false,
        message: 'Only PDF files are allowed'
      })
    }

    // Check duplicate week, excluding current report
    const [existing] = await db.query(
      `SELECT id FROM weekly_reports
       WHERE student_id = ?
       AND week_number = ?
       AND id != ?`,
      [req.user.id, week, id]
    )

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'A report for this week already exists'
      })
    }

    // Update Pending or Rejected report
    // After editing, report goes back to Pending
    const [result] = await db.query(
      `UPDATE weekly_reports
       SET
        week_number = ?,
        start_date = ?,
        end_date = ?,
        hours = ?,
        tasks = ?,
        skills = ?,
        challenges = ?,
        next_week_plan = ?,
        file_name = COALESCE(?, file_name),
        file_data = COALESCE(?, file_data),
        status = 'Pending',
        feedback = NULL
       WHERE id = ?
       AND student_id = ?
       AND status IN ('Pending', 'Rejected')`,
      [
        week,
        startDate,
        endDate,
        hours,
        tasks,
        skills,
        challenges || '',
        nextWeekPlan || '',
        fileName || null,
        fileData || null,
        id,
        req.user.id
      ]
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pending or rejected report not found'
      })
    }

    await logStudentActivity(
      req.user.id,
      'Weekly Report Update',
      `Student updated and resubmitted Week ${week} report`
    )

    res.json({
      success: true,
      message: 'Weekly report updated and resubmitted successfully'
    })

  } catch (error) {
    console.error('UPDATE WEEKLY REPORT ERROR:', error)

    res.status(500).json({
      success: false,
      message: 'Failed to update weekly report'
    })
  }
})

// Delete pending weekly report
router.delete('/weekly-reports/:id', async (req, res) => {
  try {
    const { id } = req.params

    const [result] = await db.query(
      `DELETE FROM weekly_reports
       WHERE id = ? AND student_id = ? AND status = 'Pending'`,
      [id, req.user.id]
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pending report not found'
      })
    }

    await logStudentActivity(req.user.id, 'Weekly Report Deletion', 'Student deleted a pending weekly report')

    res.json({
      success: true,
      message: 'Weekly report deleted successfully'
    })
  } catch (error) {
    console.error('DELETE WEEKLY REPORT ERROR:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete weekly report'
    })
  }
})

module.exports = router