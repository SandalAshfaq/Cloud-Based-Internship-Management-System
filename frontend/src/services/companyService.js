
import api from './api'

import {
  getStudentProfile,
  getOfferLetters,
  getAttendance,
  getLeaveApplications,
  getWeeklyReports,
  getWorkingHours
} from './studentService'

// Company Dashboard Data
export const getCompanyDashboardData = () => {

  const profile = getStudentProfile()
  const offers = getOfferLetters()
  const attendance = getAttendance()
  const leaves = getLeaveApplications()
  const reports = getWeeklyReports()

  const verifiedOffers = offers.filter(
    (item) => item.status === 'Verified'
  )

  return {
    profile,
    offers,
    attendance,
    leaves,
    reports,

    totalInterns:
      profile.name && verifiedOffers.length > 0 ? 1 : 0,

    pendingOffers: offers.filter(
      (item) => item.status === 'Pending'
    ).length,

    verifiedOffers: verifiedOffers.length,

    rejectedOffers: offers.filter(
      (item) => item.status === 'Rejected'
    ).length,

    presentDays: attendance.filter(
      (item) => item.status === 'Present'
    ).length,

    totalHours: attendance.reduce(
      (total, item) => total + getWorkingHours(item),
      0
    ),

    pendingLeaves: leaves.filter(
      (item) => item.status === 'Pending'
    ).length,

    approvedLeaves: leaves.filter(
      (item) => item.status === 'Approved'
    ).length,

    approvedReports: reports.filter(
      (item) => item.status === 'Approved'
    ).length,

    internship: verifiedOffers[0] || null
  }
}

// Verify or Reject Offer Letter
export const updateOfferLetterStatus = (
  id,
  status,
  feedback = ''
) => {

  if (!['Verified', 'Rejected'].includes(status)) {
    throw new Error('Invalid offer letter status')
  }

  if (status === 'Rejected' && !feedback.trim()) {
    throw new Error('Rejection reason is required')
  }

  const offers = getOfferLetters()

  const offer = offers.find(
    (item) => item.id === id
  )

  if (!offer || offer.status !== 'Pending') {
    throw new Error('Offer letter is no longer pending')
  }

  if (
    status === 'Verified' &&
    offers.some(
      (item) =>
        item.id !== id &&
        item.status === 'Verified'
    )
  ) {
    throw new Error(
      'This demo supports only one verified internship per student'
    )
  }

  const updatedOffers = offers.map((item) => {

    if (item.id === id) {
      return {
        ...item,
        status,
        feedback: feedback.trim(),
        reviewedAt: new Date().toISOString()
      }
    }

    return item
  })

  localStorage.setItem(
    'studentOfferLetters',
    JSON.stringify(updatedOffers)
  )

  return updatedOffers
}

// Fetch University Recommendation Letters from MySQL
export const fetchCompanyRecommendationLetters = async () => {

  const response = await api.get(
    '/company/recommendation-letters'
  )

  return response.data.letters || []
}
// Save generated offer letter in database
export const saveCompanyOfferLetter = async (offerData) => {
  const response = await api.post(
    '/company/offer-letters',
    offerData
  )

  return response.data
}


export const fetchCompanyAttendance = async () => {
  const response = await api.get('/company/attendance')
  return response.data.records || []
}

export const updateAttendanceVerification = async (id, status) => {
  const response = await api.put(`/company/attendance/${id}`, {
    status
  })
  return response.data
}

export const fetchCompanyLeaveRequests = async () => {
  const response = await api.get('/company/leave-requests')
  return response.data.requests || []
}

export const updateCompanyLeaveRequest = async (id, status) => {
  const response = await api.put(`/company/leave-requests/${id}`, {
    status
  })

  return response.data
}
