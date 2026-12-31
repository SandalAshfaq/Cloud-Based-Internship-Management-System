
import api from './api'

const getStoredData = (key, fallback = []) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

export const getStudentProfile = () =>
  getStoredData('demoStudentProfile', {})

export const getAttendance = () =>
  getStoredData('studentAttendance')

export const getWeeklyReports = () =>
  getStoredData('studentWeeklyReports')

export const getLeaveApplications = () =>
  getStoredData('studentLeaveApplications')

export const getOfferLetters = () =>
  getStoredData('studentOfferLetters')

export const getRecommendations = () =>
  getStoredData('recommendationRequests')

// Calculate working hours
export const getWorkingHours = (record) => {
  if (!record.checkIn || !record.checkOut) return 0

  return Math.max(
    0,
    (new Date(record.checkOut) -
      new Date(record.checkIn)) / 3600000
  )
}

// Existing dashboard data
export const getDashboardData = () => {
  const profile = getStudentProfile()
  const attendance = getAttendance()
  const reports = getWeeklyReports()
  const leaves = getLeaveApplications()
  const offers = getOfferLetters()
  const recommendations = getRecommendations()

  const presentDays = attendance.filter(
    (item) => item.status === 'Present'
  ).length

  const totalHours = attendance.reduce(
    (total, item) => total + getWorkingHours(item),
    0
  )

  const pendingLeaves = leaves.filter(
    (item) => item.status === 'Pending'
  ).length

  const approvedReports = reports.filter(
    (item) => item.status === 'Approved'
  ).length

  const internship =
    offers.find((item) => item.status === 'Verified') ||
    offers.find((item) => item.status === 'Pending') ||
    null

  let totalWeeks = 0

  if (internship?.startDate && internship?.endDate) {
    const days =
      (new Date(internship.endDate) -
        new Date(internship.startDate)) / 86400000 + 1

    totalWeeks = Math.max(0, Math.ceil(days / 7))
  }

  const progress = totalWeeks
    ? Math.min(
        100,
        Math.round(reports.length / totalWeeks * 100)
      )
    : 0

  return {
    profile,
    attendance,
    reports,
    leaves,
    offers,
    recommendations,
    presentDays,
    totalHours,
    pendingLeaves,
    approvedReports,
    internship,
    totalWeeks,
    progress
  }
}

// Fetch profile from MySQL
export const fetchStudentProfile = async () => {
  const response = await api.get('/student/profile')
  return response.data.profile
}

// Save profile to MySQL
export const saveStudentProfile = async (profile) => {
  const response = await api.put('/student/profile', profile)
  return response.data
}

 
// ===============================
// RECOMMENDATION API FUNCTIONS
// ===============================

// Fetch registered teachers
export const fetchTeachers = async () => {
  const response = await api.get('/student/teachers')
  return response.data.teachers
}

// Fetch recommendation requests from MySQL
export const fetchRecommendations = async () => {
  const response = await api.get('/student/recommendations')
  return response.data.requests
}

// Submit recommendation request to MySQL
export const createRecommendation = async (requestData) => {
  const response = await api.post(
    '/student/recommendations',
    requestData
  )
  return response.data
}

// Cancel pending recommendation request
export const cancelRecommendation = async (id) => {
  const response = await api.delete(
    `/student/recommendations/${id}`
  )
  return response.data
}
// Submit university recommendation letter to company
export const submitRecommendationLetter = async (letterData) => {
  const response = await api.post(
    '/student/recommendation-letters',
    letterData
  )

  return response.data
}

// Fetch offer letters from database
export const fetchStudentOfferLetters = async () => {
  const response = await api.get('/student/offer-letters')
  return response.data.offers || []
}

 
// ===============================
// ATTENDANCE API FUNCTIONS
// ===============================

// Fetch attendance records from MySQL
export const fetchStudentAttendance = async () => {
  const response = await api.get('/student/attendance')
  return response.data.records || []
}

// Student Check In
export const studentCheckIn = async (location) => {
  const response = await api.post('/student/attendance/check-in', {
    location
  })

  return response.data
}

// Student Check Out
export const studentCheckOut = async (location) => {
  const response = await api.post('/student/attendance/check-out', {
    location
  })

  return response.data
}

export const fetchStudentLeaveApplications = async () => {
  const response = await api.get('/student/leave-applications')
  return response.data.applications || []
}

export const createStudentLeaveApplication = async (data) => {
  const response = await api.post('/student/leave-applications', data)
  return response.data
}

export const cancelStudentLeaveApplication = async (id) => {
  const response = await api.delete(`/student/leave-applications/${id}`)
  return response.data
}
// Weekly Reports

export const fetchStudentWeeklyReports = async () => {
  const response = await api.get('/student/weekly-reports')
  return response.data.reports || []
}

export const createStudentWeeklyReport = async (data) => {
  const response = await api.post('/student/weekly-reports', data)
  return response.data
}

export const updateStudentWeeklyReport = async (id, data) => {
  const response = await api.put(`/student/weekly-reports/${id}`, data)
  return response.data
}

export const deleteStudentWeeklyReport = async (id) => {
  const response = await api.delete(`/student/weekly-reports/${id}`)
  return response.data
}