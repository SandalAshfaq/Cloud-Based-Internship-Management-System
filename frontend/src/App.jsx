
import React from 'react'

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import Login from './pages/Login'
import Register from './pages/Register'

import StudentDashboard from './pages/StudentDashboard'
import TeacherDashboard from './pages/TeacherDashboard'
import CompanyDashboard from './pages/CompanyDashboard'
import AdminDashboard from './pages/AdminDashboard'

// Student Pages
import StudentProfile from './pages/student/StudentProfile'
import Recommendation from './pages/student/Recommendation'
import OfferLetter from './pages/student/OfferLetter'
import Attendance from './pages/student/Attendance'
import LeaveApplication from './pages/student/LeaveApplication'
import WeeklyReports from './pages/student/WeeklyReports'

// Teacher Pages
import RecommendationRequests from './pages/teacher/RecommendationRequests'
import RecommendationLetters from './pages/teacher/RecommendationLetters'
import WeeklyReportReview from './pages/teacher/WeeklyReportReview'
import StudentManagement from './pages/teacher/StudentManagement'
import InternshipMonitoring from './pages/teacher/InternshipMonitoring'
import OfferLetterVerification from './pages/teacher/OfferLetterVerification'
import TeacherAttendanceVerification from './pages/teacher/AttendanceVerification'

// Company Pages
import CompanyLayout from './layouts/CompanyLayout'
import GenerateOfferLetter from './pages/company/GenerateOfferLetter'
import RecommendationLetterStorage from './pages/company/RecommendationLetterStorage'
import CompletionCertificate from './pages/company/CompletionCertificate'
import CompanyAttendanceVerification from './pages/company/AttendanceVerification'
import LeaveRequests from './pages/company/LeaveRequests'
import InternManagement from './pages/company/InternManagement'
import InternshipProgressTracking from './pages/company/InternshipProgressTracking'

// Admin Pages
import AdminLayout from './layouts/AdminLayout'
import AdminStudentManagement from './pages/admin/StudentManagement'
import CompanyManagement from './pages/admin/CompanyManagement'
import AdminInternshipMonitoring from './pages/admin/InternshipMonitoring'
import ReportsManagement from './pages/admin/ReportsManagement'


const App = () => {

  return (

    <BrowserRouter>

      <Routes>

        <Route path="/" element={<Login />} />

        <Route path="/register" element={<Register />} />

        {/* Student Routes */}

        <Route
          path="/student/dashboard"
          element={<StudentDashboard />}
        />

        <Route
          path="/student/profile"
          element={<StudentProfile />}
        />

        <Route
          path="/student/recommendation"
          element={<Recommendation />}
        />

        <Route
          path="/student/offer-letter"
          element={<OfferLetter />}
        />

        <Route
          path="/student/attendance"
          element={<Attendance />}
        />

        <Route
          path="/student/leave"
          element={<LeaveApplication />}
        />

        <Route
          path="/student/reports"
          element={<WeeklyReports />}
        />

        {/* Teacher Routes */}

        <Route
          path="/teacher/dashboard"
          element={<TeacherDashboard />}
        />

        <Route
          path="/teacher/students"
          element={<StudentManagement />}
        />

        <Route
          path="/teacher/recommendations"
          element={<RecommendationRequests />}
        />

        <Route
          path="/teacher/letters"
          element={<RecommendationLetters />}
        />

        <Route
          path="/teacher/attendance"
          element={<TeacherAttendanceVerification />}
        />

        <Route
          path="/teacher/reports"
          element={<WeeklyReportReview />}
        />

        <Route
          path="/teacher/monitoring"
          element={<InternshipMonitoring />}
        />

        <Route
          path="/teacher/offer-letters"
          element={<OfferLetterVerification />}
        />

        {/* Company Routes */}

        <Route
          path="/company/dashboard"
          element={<CompanyDashboard />}
        />

        <Route
          path="/company/generate-offer"
          element={
            <CompanyLayout>
              <GenerateOfferLetter />
            </CompanyLayout>
          }
        />

        <Route
          path="/company/recommendations"
          element={
            <CompanyLayout>
              <RecommendationLetterStorage />
            </CompanyLayout>
          }
        />

        <Route
          path="/company/completion-certificate"
          element={
            <CompanyLayout>
              <CompletionCertificate />
            </CompanyLayout>
          }
        />

        <Route
          path="/company/attendance"
          element={
            <CompanyLayout>
              <CompanyAttendanceVerification />
            </CompanyLayout>
          }
        />

        <Route
          path="/company/leaves"
          element={
            <CompanyLayout>
              <LeaveRequests />
            </CompanyLayout>
          }
        />

        <Route
          path="/company/interns"
          element={
            <CompanyLayout>
              <InternManagement />
            </CompanyLayout>
          }
        />

        <Route
          path="/company/progress"
          element={
            <CompanyLayout>
              <InternshipProgressTracking />
            </CompanyLayout>
          }
        />

        {/* Admin Routes */}

        <Route
          path="/admin/dashboard"
          element={
            <AdminLayout>
              <AdminDashboard />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/students"
          element={
            <AdminLayout>
              <AdminStudentManagement />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/companies"
          element={
            <AdminLayout>
              <CompanyManagement />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/internships"
          element={
            <AdminLayout>
              <AdminInternshipMonitoring />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/reports"
          element={
            <AdminLayout>
              <ReportsManagement />
            </AdminLayout>
          }
        />

        {/* Default Route */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

    </BrowserRouter>

  )
}

export default App
