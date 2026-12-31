
import api from './api'

// Fetch teacher's recommendation requests from MySQL
export const fetchTeacherRecommendations = async () => {
  const response = await api.get('/teacher/recommendations')
  return Array.isArray(response.data.requests)
    ? response.data.requests
    : []
}

// Approve or reject recommendation request
export const updateRecommendationStatus = async (
  id,
  status,
  feedback = ''
) => {
  const response = await api.put(`/teacher/recommendations/${id}`, {
    status,
    feedback
  })

  return response.data
}

// Teacher dashboard statistics
export const getTeacherDashboardData = async () => {
  const requests = await fetchTeacherRecommendations()

  return {
    requests,
    recommendations: requests,
    totalRequests: requests.length,

    pendingRecommendations: requests.filter(
      item => item.status === 'Pending'
    ).length,

    approvedRecommendations: requests.filter(
      item => item.status === 'Approved'
    ).length,

    rejectedRecommendations: requests.filter(
      item => item.status === 'Rejected'
    ).length
  }
}

export const fetchTeacherWeeklyReports = async () => {
  const response = await api.get('/teacher/weekly-reports')

  console.log('WEEKLY REPORT API RESPONSE:', response.data)

  return Array.isArray(response.data.reports)
    ? response.data.reports
    : []
}

// Approve or reject weekly report with teacher feedback
export const updateWeeklyReportStatus = async (
  id,
  status,
  feedback = ''
) => {
  const response = await api.put(`/teacher/weekly-reports/${id}`, {
    status,
    feedback
  })

  return response.data
}

// Teacher offer letters
export const fetchTeacherOfferLetters = async () => {
  const response = await api.get('/teacher/offer-letters')
  return response.data.offers || []
}

export const updateOfferLetterStatus = async (id, status) => {
  const response = await api.put(`/teacher/offer-letters/${id}`, {
    status
  })

  return response.data
}
// Fetch attendance of all registered students
export const fetchTeacherAttendance = async () => {
  const response = await api.get('/teacher/attendance')

  return Array.isArray(response.data.records)
    ? response.data.records
    : []
}

// Verify or reject student attendance
export const updateTeacherAttendanceStatus = async (id, status) => {
  const response = await api.put(`/teacher/attendance/${id}`, {
    status
  })

  return response.data
}
// Fetch all registered students for Teacher Portal
export const fetchTeacherStudents = async () => {
  const response = await api.get('/teacher/students')

  return Array.isArray(response.data.students)
    ? response.data.students
    : []
}
