import React, { useEffect, useState } from 'react'
import {
  Users,
  Building2,
  Briefcase,
  FileText,
  Clock,
  CalendarCheck,
  CheckCircle,
  AlertCircle,
  Activity
} from 'lucide-react'

import {
  fetchAdminDashboard,
  fetchAdminRecentActivity
} from '../services/adminService'

const AdminDashboard = () => {
  const [data, setData] = useState({
    students: 0,
    companies: 0,
    offers: 0,
    recommendations: 0,
    reports: 0,
    pendingRecommendations: 0,
    pendingLeaves: 0,
    pendingReports: 0,
    approvedReports: 0,
    verifiedAttendance: 0
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Recent activity states
  const [activities, setActivities] = useState([])
  const [activityLoading, setActivityLoading] = useState(true)
  const [activityError, setActivityError] = useState('')

  // Load dashboard statistics
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        setError('')

        const dashboard = await fetchAdminDashboard()
        setData(prev => ({ ...prev, ...dashboard }))
      } catch (err) {
        console.error('Admin dashboard error:', err)

        setError(
          err.response?.data?.message ||
          'Failed to load dashboard data.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // Load recent system activity
  useEffect(() => {
    const loadActivities = async () => {
      try {
        setActivityLoading(true)
        setActivityError('')

        const result = await fetchAdminRecentActivity()
        setActivities(Array.isArray(result) ? result : [])
      } catch (err) {
        console.error('Activity loading error:', err)

        setActivityError(
          err.response?.data?.message ||
          'Failed to load recent activities.'
        )
      } finally {
        setActivityLoading(false)
      }
    }

    loadActivities()
  }, [])

  const stats = [
    {
      title: 'Registered Students',
      value: data.students,
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      title: 'Registered Companies',
      value: data.companies,
      icon: Building2,
      color: 'text-purple-600',
      bg: 'bg-purple-50'
    },
    {
      title: 'Internship Offers',
      value: data.offers,
      icon: Briefcase,
      color: 'text-green-600',
      bg: 'bg-green-50'
    },
    {
      title: 'Weekly Reports',
      value: data.reports,
      icon: FileText,
      color: 'text-orange-600',
      bg: 'bg-orange-50'
    }
  ]

  const getStatusStyle = status => {
    if (status === 'Approved' || status === 'Verified') {
      return 'bg-green-100 text-green-700'
    }

    if (status === 'Rejected') {
      return 'bg-red-100 text-red-700'
    }

    if (status === 'Generated') {
      return 'bg-blue-100 text-blue-700'
    }

    return 'bg-amber-100 text-amber-700'
  }

  const formatActivityDate = date => {
    if (!date) return 'Recently'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Recently'
    }

    return parsedDate.toLocaleString()
  }

  return (
    <div className="min-h-screen space-y-7 bg-slate-50 p-5 md:p-8">

      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Admin Dashboard
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          University Internship Management System overview.
        </p>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          Loading dashboard data...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error}
        </div>
      ) : (
        <>

          {/* Main Statistics */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

            {stats.map((item, index) => {
              const Icon = item.icon

              return (
                <div
                  key={index}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">

                    <div>
                      <p className="text-sm text-slate-500">
                        {item.title}
                      </p>

                      <h2 className="mt-3 text-3xl font-bold text-slate-800">
                        {item.value}
                      </h2>
                    </div>

                    <div className={`rounded-xl p-3 ${item.bg}`}>
                      <Icon size={25} className={item.color} />
                    </div>

                  </div>
                </div>
              )
            })}

          </div>

          {/* Pending Statistics */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <Clock className="text-amber-600" size={22} />

                <p className="text-sm font-medium text-slate-600">
                  Pending Recommendations
                </p>
              </div>

              <h2 className="mt-3 text-2xl font-bold text-slate-800">
                {data.pendingRecommendations}
              </h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <CalendarCheck className="text-orange-600" size={22} />

                <p className="text-sm font-medium text-slate-600">
                  Pending Leaves
                </p>
              </div>

              <h2 className="mt-3 text-2xl font-bold text-slate-800">
                {data.pendingLeaves}
              </h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <AlertCircle className="text-purple-600" size={22} />

                <p className="text-sm font-medium text-slate-600">
                  Pending Reports
                </p>
              </div>

              <h2 className="mt-3 text-2xl font-bold text-slate-800">
                {data.pendingReports}
              </h2>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <CheckCircle className="text-green-600" size={22} />

                <p className="text-sm font-medium text-slate-600">
                  Verified Attendance
                </p>
              </div>

              <h2 className="mt-3 text-2xl font-bold text-slate-800">
                {data.verifiedAttendance}
              </h2>
            </div>

          </div>

          {/* Recent Activity and Report Overview */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

            {/* Recent System Activity */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-2">

              <div className="mb-5 flex items-center gap-3">
                <Activity className="text-indigo-600" size={22} />

                <h2 className="text-lg font-bold text-slate-800">
                  Recent System Activity
                </h2>
              </div>

              <div className="space-y-4">

                {activityLoading ? (
                  <p className="py-10 text-center text-sm text-slate-400">
                    Loading activities...
                  </p>
                ) : activityError ? (
                  <p className="py-10 text-center text-sm text-red-500">
                    {activityError}
                  </p>
                ) : activities.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-400">
                    No recent system activity available.
                  </p>
                ) : (
                  activities.map(activity => (
                    <div
                      key={activity.id}
                      className="flex items-start gap-3 border-b border-slate-100 pb-4 last:border-0"
                    >

                      <div className="rounded-lg bg-indigo-50 p-2">
                        <Activity
                          size={18}
                          className="text-indigo-600"
                        />
                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="text-sm font-semibold text-slate-800">
                          {activity.description}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {activity.userName} · {activity.userRole}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {formatActivityDate(activity.createdAt)}
                        </p>

                      </div>
                    </div>
                  ))
                )}

              </div>
            </div>

            {/* Report Overview */}
            <div className="rounded-xl border border-slate-200 bg-white p-6">

              <h2 className="mb-5 text-lg font-bold text-slate-800">
                Report Overview
              </h2>

              <div className="space-y-5">

                <div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-slate-500">
                      Approved Reports
                    </span>

                    <span className="font-semibold text-green-600">
                      {data.approvedReports}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-green-500"
                      style={{
                        width: `${
                          data.reports
                            ? (data.approvedReports / data.reports) * 100
                            : 0
                        }%`
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-slate-500">
                      Pending Reports
                    </span>

                    <span className="font-semibold text-amber-600">
                      {data.pendingReports}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-amber-500"
                      style={{
                        width: `${
                          data.reports
                            ? (data.pendingReports / data.reports) * 100
                            : 0
                        }%`
                      }}
                    />
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <p className="text-sm text-slate-500">
                    Total Submitted Reports
                  </p>

                  <p className="mt-2 text-3xl font-bold text-slate-800">
                    {data.reports}
                  </p>
                </div>

              </div>
            </div>

          </div>

          {/* System Information */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">

            <h2 className="mb-4 text-lg font-bold text-slate-800">
              System Information
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

              <div>
                <p className="text-xs text-slate-400">
                  System Name
                </p>

                <p className="mt-1 font-semibold text-slate-700">
                  University Internship Management System
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">
                  Platform
                </p>

                <p className="mt-1 font-semibold text-slate-700">
                  Cloud-Based Web Application
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">
                  Portal
                </p>

                <p className="mt-1 font-semibold text-slate-700">
                  University Administration
                </p>
              </div>

            </div>
          </div>

        </>
      )}

    </div>
  )
}

export default AdminDashboard
