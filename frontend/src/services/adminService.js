import api from './api'

// Fetch Admin Dashboard data from MySQL
export const fetchAdminDashboard = async () => {
  const response = await api.get('/admin/dashboard')
  return response.data.dashboard
}
// Fetch all weekly reports for Admin
export const fetchAdminWeeklyReports = async () => {
  const response = await api.get('/admin/weekly-reports')
  return response.data.reports || []
}
// Fetch all registered companies
export const fetchAdminCompanies = async () => {
  const response = await api.get('/admin/companies')
  return response.data.companies || []
}
// Fetch all registered students
export const fetchAdminStudents = async () => {
  const response = await api.get('/admin/students')
  return response.data.students || []
}
// Fetch internship monitoring data
export const fetchAdminMonitoring = async () => {
  const response = await api.get('/admin/monitoring')

  return {
    offers: response.data.offers || [],
    attendance: response.data.attendance || [],
    reports: response.data.reports || []
  }
}

// Fetch recent system activities
export const fetchAdminRecentActivity = async () => {
  const response = await api.get('/admin/activity')
  return response.data.activities || []
}