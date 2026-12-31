
import React, { useState, useEffect } from 'react'

import {
  Users,
  FileText,
  ClipboardList,
  CheckCircle2,
  ArrowRight,
  Clock
} from 'lucide-react'

import { Link } from 'react-router-dom'

import TeacherLayout from '../layouts/TeacherLayout'
import StatCard from '../components/StatCard'

import {
  getTeacherDashboardData,
  fetchTeacherWeeklyReports,
  fetchTeacherStudents
} from '../services/teacherService'

const emptyData = {
  requests: [],
  recommendations: [],
  reports: [],
  attendance: [],
  profile: {},
  totalStudents: 0,
  pendingRecommendations: 0,
  approvedRecommendations: 0,
  rejectedRecommendations: 0,
  pendingReports: 0,
  approvedReports: 0,
  rejectedReports: 0
}

const TeacherDashboard = () => {
  const [data, setData] = useState(emptyData)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Load dashboard data from MySQL
  const loadDashboard = async () => {
    console.log('TEACHER DASHBOARD FUNCTION STARTED')
    console.log('TEACHER DASHBOARD COMPONENT LOADED')
    try {
      setLoading(true)
      setError('')

      const [result, reports, students] = await Promise.all([

        getTeacherDashboardData(),
        fetchTeacherWeeklyReports(),
        fetchTeacherStudents()
      ])
      console.log('TEACHER DASHBOARD RESULT:', result)
      console.log('WEEKLY REPORTS FROM API:', reports)
      console.log('STUDENTS FROM API:', students)

      // Calculate weekly report statistics
      const pendingReports = reports.filter(
        item => item.status === 'Pending'
      ).length

      const approvedReports = reports.filter(
        item => item.status === 'Approved'
      ).length

      const rejectedReports = reports.filter(
        item => item.status === 'Rejected'
      ).length

      setData({
        ...emptyData,
        ...result,

        requests: Array.isArray(result.requests)
          ? result.requests
          : [],

        recommendations: Array.isArray(result.recommendations)
          ? result.recommendations
          : [],

        reports,
        totalStudents: students.length,

        pendingReports,
        approvedReports,
        rejectedReports
      })

    } catch (err) {
      console.error('TEACHER DASHBOARD ERROR:', err)

      setError(
        err.response?.data?.message ||
        'Unable to load teacher dashboard'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  // Latest pending recommendation requests
  const pendingRequests = data.recommendations
    .filter(item => item.status === 'Pending')
    .slice(0, 5)

  // Main dashboard statistics
  const stats = [
    {
      title: 'Total Students',
      value: data.totalStudents,
      icon: Users,
      color: 'bg-blue-100 text-blue-600',
      description: 'Registered student profiles'
    },
    {
      title: 'Pending Requests',
      value: data.pendingRecommendations,
      icon: FileText,
      color: 'bg-orange-100 text-orange-600',
      description: 'Recommendation requests'
    },
    {
      title: 'Pending Reports',
      value: data.pendingReports,
      icon: ClipboardList,
      color: 'bg-purple-100 text-purple-600',
      description: 'Reports awaiting review'
    },
    {
      title: 'Approved Requests',
      value: data.approvedRecommendations,
      icon: CheckCircle2,
      color: 'bg-green-100 text-green-600',
      description: 'Approved recommendations'
    }
  ]

  // Weekly report statistics
  const reportStats = [
    {
      title: 'Submitted',
      value: data.reports.length,
      color: 'bg-blue-500'
    },
    {
      title: 'Approved',
      value: data.approvedReports,
      color: 'bg-green-500'
    },
    {
      title: 'Pending',
      value: data.pendingReports,
      color: 'bg-orange-500'
    },
    {
      title: 'Rejected',
      value: data.rejectedReports,
      color: 'bg-red-500'
    }
  ]

  return (
    <TeacherLayout>
      <div className="space-y-6">

        {/* Page Heading */}
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Teacher Dashboard
          </h1>

          <p className="text-gray-500 mt-2">
            Manage student internships and academic progress
          </p>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="bg-white rounded-xl p-10 text-center">
            Loading dashboard...
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-700 rounded-xl p-5">
            {error}

            <button
              onClick={loadDashboard}
              className="ml-3 underline font-semibold"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* Welcome Banner */}
            <div className="bg-linear-to-r from-[#102449] to-blue-700 rounded-2xl p-8 text-white">
              <p className="text-sm text-blue-200">
                FACULTY SUPERVISOR PORTAL
              </p>

              <h2 className="text-3xl font-bold mt-3">
                Welcome, Teacher!
              </h2>

              <p className="text-blue-100 mt-3">
                Review recommendation requests, monitor student activities and evaluate internship reports.
              </p>

              <Link
                to="/teacher/recommendations"
                className="inline-flex items-center gap-2 bg-white text-blue-800 px-5 py-3 rounded-lg font-semibold mt-6 hover:bg-blue-50"
              >
                Review Requests
                <ArrowRight size={18} />
              </Link>
            </div>

            {/* Main Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              {stats.map(stat => (
                <StatCard key={stat.title} {...stat} />
              ))}
            </div>

            {/* Recommendations and Reports */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

              {/* Pending Recommendations */}
              <div className="bg-white rounded-xl p-6 shadow-sm">

                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-slate-800">
                    Pending Recommendations
                  </h2>

                  <Link
                    to="/teacher/recommendations"
                    className="text-sm font-semibold text-blue-600 hover:underline"
                  >
                    View All
                  </Link>
                </div>

                {pendingRequests.length === 0 ? (
                  <div className="text-center py-10">
                    <CheckCircle2
                      size={45}
                      className="mx-auto text-gray-300"
                    />

                    <p className="text-gray-500 mt-3">
                      No pending recommendation requests
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingRequests.map(request => (
                      <div
                        key={request.id}
                        className="flex items-center gap-4 border-b border-gray-100 pb-4"
                      >
                        <div className="bg-blue-100 text-blue-600 p-3 rounded-lg">
                          <FileText size={23} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-slate-800">
                            {request.studentName || 'Student'}
                          </h3>

                          <p className="text-sm text-gray-500">
                            {request.company || request.company_name}
                          </p>

                          <p className="text-xs text-gray-400">
                            {request.position}
                          </p>
                        </div>

                        <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-semibold">
                          Pending
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Weekly Report Overview */}
              <div className="bg-white rounded-xl p-6 shadow-sm">

                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-slate-800">
                    Weekly Report Overview
                  </h2>

                  <Link
                    to="/teacher/reports"
                    className="text-sm font-semibold text-blue-600 hover:underline"
                  >
                    View All
                  </Link>
                </div>

                <div className="space-y-6">

                  {reportStats.map(item => {
                    const percentage = data.reports.length > 0
                      ? (item.value / data.reports.length) * 100
                      : 0

                    return (
                      <div key={item.title}>

                        <div className="flex justify-between mb-2">
                          <p className="text-sm font-medium text-gray-600">
                            {item.title}
                          </p>

                          <p className="font-bold text-slate-800">
                            {item.value}
                          </p>
                        </div>

                        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-3 rounded-full transition-all duration-500 ${item.color}`}
                            style={{
                              width: `${percentage}%`
                            }}
                          />
                        </div>

                      </div>
                    )
                  })}

                </div>

                <div className="bg-blue-50 rounded-lg p-4 mt-6 flex items-center gap-3">
                  <Clock size={23} className="text-blue-600" />

                  <p className="text-sm text-blue-700">
                    {data.pendingReports} report(s) waiting for review.
                  </p>
                </div>

              </div>
            </div>

            {/* Student Overview */}
            <div className="bg-white rounded-xl p-6 shadow-sm">

              <h2 className="text-xl font-bold text-slate-800 mb-5">
                Student Overview
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">

                  <thead className="bg-slate-100 text-gray-600">
                    <tr>
                      <th className="p-4">Student Name</th>
                      <th className="p-4">Company</th>
                      <th className="p-4">Position</th>
                      <th className="p-4">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {data.recommendations.length === 0 ? (
                      <tr>
                        <td
                          colSpan="4"
                          className="p-5 text-center text-gray-500"
                        >
                          No student records available
                        </td>
                      </tr>
                    ) : (
                      data.recommendations.map(request => (
                        <tr
                          key={request.id}
                          className="border-b border-gray-100"
                        >
                          <td className="p-4 font-semibold">
                            {request.studentName || 'Student'}
                          </td>

                          <td className="p-4">
                            {request.company || request.company_name || 'N/A'}
                          </td>

                          <td className="p-4">
                            {request.position || 'N/A'}
                          </td>

                          <td className="p-4">
                            {request.status}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>

                </table>
              </div>
            </div>

          </>
        )}
      </div>
    </TeacherLayout>
  )
}

export default TeacherDashboard
