
import React, { useState, useEffect } from 'react'

import {
  CalendarCheck,
  Clock,
  ClipboardList,
  CalendarDays,
  Building2,
  MapPin,
  ExternalLink
} from 'lucide-react'

import TeacherLayout from '../../layouts/TeacherLayout'
import StatCard from '../../components/StatCard'
import AttendanceChart from '../../components/AttendanceChart'

import {
  getDashboardData,
  getWorkingHours
} from '../../services/studentService'

import {
  fetchTeacherWeeklyReports
} from '../../services/teacherService'

const InternshipMonitoring = () => {

  // Existing internship monitoring data
  const [data] = useState(() => getDashboardData())

  // Weekly reports from MySQL
  const [reports, setReports] = useState([])
  const [reportsLoading, setReportsLoading] = useState(true)
  const [reportError, setReportError] = useState('')

  // Safely handle existing dashboard data
  const profile = data?.profile || {}

  const attendance = Array.isArray(data?.attendance)
    ? data.attendance
    : []

  const leaves = Array.isArray(data?.leaves)
    ? data.leaves
    : []

  const internship = data?.internship || null

  const totalWeeks = Number(data?.totalWeeks) || 0
  const totalHours = Number(data?.totalHours) || 0
  const presentDays = Number(data?.presentDays) || 0

  // Fetch teacher weekly reports from backend
  useEffect(() => {

    let isMounted = true

    const loadWeeklyReports = async () => {

      try {

        setReportsLoading(true)
        setReportError('')

        const result = await fetchTeacherWeeklyReports()

        if (isMounted) {

          setReports(
            Array.isArray(result) ? result : []
          )

        }

      } catch (error) {

        console.error(
          'Weekly Reports API Error:',
          error.response?.data || error.message
        )

        if (isMounted) {

          setReportError(
            error.response?.data?.message ||
            'Unable to load weekly reports.'
          )

        }

      } finally {

        if (isMounted) {
          setReportsLoading(false)
        }

      }

    }

    loadWeeklyReports()

    return () => {
      isMounted = false
    }

  }, [])

  // Calculate report statistics
  const approvedReports = reports.filter(
    item => String(item.status).trim().toLowerCase() === 'approved'
  ).length

  const pendingReports = reports.filter(
    item => String(item.status).trim().toLowerCase() === 'pending'
  ).length

  const rejectedReports = reports.filter(
    item => String(item.status).trim().toLowerCase() === 'rejected'
  ).length

  const submittedReports = reports.length

  // Approved leaves
  const approvedLeaves = leaves.filter(
    item => item.status === 'Approved'
  ).length

  // Report progress
  const reportProgress = totalWeeks > 0
    ? Math.min(
        100,
        Math.round((approvedReports / totalWeeks) * 100)
      )
    : 0

  // Statistics cards
  const stats = [

    {
      title: 'Attendance Days',
      value: presentDays,
      icon: CalendarCheck,
      color: 'bg-green-100 text-green-600',
      description: 'Completed attendance records'
    },

    {
      title: 'Recorded Hours',
      value: `${totalHours.toFixed(1)}h`,
      icon: Clock,
      color: 'bg-blue-100 text-blue-600',
      description: 'Recorded check-in/out hours'
    },

    {
      title: 'Approved Reports',
      value: reportsLoading
        ? '...'
        : `${approvedReports}/${totalWeeks || '—'}`,
      icon: ClipboardList,
      color: 'bg-purple-100 text-purple-600',
      description: 'Approved weekly reports'
    },

    {
      title: 'Approved Leaves',
      value: approvedLeaves,
      icon: CalendarDays,
      color: 'bg-orange-100 text-orange-600',
      description: 'Approved leave applications'
    }

  ]

  // Format attendance time
  const formatTime = (value) => {

    if (!value) return '—'

    return new Date(value).toLocaleTimeString(
      'en-US',
      {
        hour: '2-digit',
        minute: '2-digit'
      }
    )

  }

  // Render attendance location
  const renderLocation = (location) => {

    if (
      !location ||
      !Number.isFinite(Number(location.latitude)) ||
      !Number.isFinite(Number(location.longitude))
    ) {
      return '—'
    }

    return (

      <a
        href={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-blue-600 hover:underline"
      >

        <MapPin size={15} />

        View Location

        <ExternalLink size={13} />

      </a>

    )

  }

  return (

    <TeacherLayout>

      <div className="space-y-6">

        {/* Page Heading */}

        <div>

          <h1 className="text-3xl font-bold text-slate-800">
            Internship Monitoring
          </h1>

          <p className="text-gray-500 mt-2">
            Monitor student attendance and internship progress
          </p>

        </div>


        {/* Statistics */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

          {stats.map((stat) => (

            <StatCard
              key={stat.title}
              {...stat}
            />

          ))}

        </div>


        {/* Internship Overview */}

        <div className="bg-white rounded-xl p-6 shadow-sm">

          <div className="flex items-center gap-3 mb-6">

            <Building2
              size={26}
              className="text-blue-700"
            />

            <h2 className="text-xl font-bold text-slate-800">
              Internship Overview
            </h2>

          </div>

          {internship ? (

            <>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

                {[
                  ['Student Name', profile.name],
                  ['Roll Number', profile.rollNo],
                  ['Company', internship.company],
                  ['Position', internship.position],
                  ['Start Date', internship.startDate],
                  ['End Date', internship.endDate],
                  ['Supervisor', internship.supervisor],
                  ['Duration', `${totalWeeks} Weeks`],
                  ['Offer Status', internship.status]
                ].map(([label, value]) => (

                  <div
                    key={label}
                    className="bg-slate-50 rounded-lg p-4"
                  >

                    <p className="text-sm text-gray-500">
                      {label}
                    </p>

                    <p className="font-semibold text-slate-800 mt-2">
                      {value || 'Not available'}
                    </p>

                  </div>

                ))}

              </div>


              {/* Progress Bar */}

              <div className="mt-8">

                <div className="flex justify-between mb-3">

                  <h3 className="font-semibold text-slate-800">
                    Approved Report Progress
                  </h3>

                  <span className="font-bold text-blue-700">
                    {reportsLoading ? '...' : `${reportProgress}%`}
                  </span>

                </div>

                <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden">

                  <div
                    className="h-full bg-linear-to-r from-blue-600 to-green-500 rounded-full transition-all duration-500"
                    style={{
                      width: `${reportProgress}%`
                    }}
                  />

                </div>

                <p className="text-sm text-gray-500 mt-3">

                  {reportsLoading
                    ? 'Loading approved reports...'
                    : `${approvedReports} approved reports out of approximately ${totalWeeks} internship weeks.`
                  }

                </p>

                {internship.status !== 'Verified' && (

                  <p className="text-sm text-orange-600 mt-2">
                    Internship offer is awaiting verification.
                  </p>

                )}

              </div>

            </>

          ) : (

            <p className="text-gray-500 text-center py-8">
              No pending or verified internship offer available
            </p>

          )}

        </div>


        {/* Attendance Chart */}

        <AttendanceChart attendance={attendance} />


        {/* Weekly Report Summary */}

        <div className="bg-white rounded-xl p-6 shadow-sm">

          <h2 className="text-xl font-bold text-slate-800 mb-5">
            Weekly Report Summary
          </h2>

          {reportsLoading ? (

            <p className="text-gray-500 text-center py-8">
              Loading weekly reports...
            </p>

          ) : reportError ? (

            <div className="text-center py-8">

              <p className="text-red-600">
                {reportError}
              </p>

            </div>

          ) : (

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

              {[
                [
                  'Submitted',
                  submittedReports,
                  'bg-blue-50 text-blue-700'
                ],
                [
                  'Approved',
                  approvedReports,
                  'bg-green-50 text-green-700'
                ],
                [
                  'Pending',
                  pendingReports,
                  'bg-orange-50 text-orange-700'
                ],
                [
                  'Rejected',
                  rejectedReports,
                  'bg-red-50 text-red-700'
                ]
              ].map(([label, value, color]) => (

                <div
                  key={label}
                  className={`rounded-xl p-5 text-center ${color}`}
                >

                  <h3 className="text-3xl font-bold">
                    {value}
                  </h3>

                  <p className="text-sm font-medium mt-2">
                    {label}
                  </p>

                </div>

              ))}

            </div>

          )}

        </div>


        {/* Attendance History */}

        <div className="bg-white rounded-xl p-6 shadow-sm">

          <h2 className="text-xl font-bold text-slate-800 mb-5">
            Student Attendance History
          </h2>

          {attendance.length === 0 ? (

            <p className="text-gray-500 text-center py-10">
              No attendance records available
            </p>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full text-left text-sm">

                <thead className="bg-slate-100 text-gray-600">

                  <tr>
                    <th className="p-4">Date</th>
                    <th className="p-4">Check In</th>
                    <th className="p-4">Check Out</th>
                    <th className="p-4">Hours</th>
                    <th className="p-4">Check-in Location</th>
                    <th className="p-4">Check-out Location</th>
                    <th className="p-4">Status</th>
                  </tr>

                </thead>

                <tbody>

                  {[...attendance]
                    .sort((a, b) =>
                      String(b.date || '').localeCompare(
                        String(a.date || '')
                      )
                    )
                    .map((record) => (

                      <tr
                        key={record.id}
                        className="border-b border-gray-100 hover:bg-slate-50"
                      >

                        <td className="p-4">
                          {record.date}
                        </td>

                        <td className="p-4">
                          {formatTime(record.checkIn)}
                        </td>

                        <td className="p-4">
                          {formatTime(record.checkOut)}
                        </td>

                        <td className="p-4">
                          {getWorkingHours(record).toFixed(2)}h
                        </td>

                        <td className="p-4">
                          {renderLocation(record.checkInLocation)}
                        </td>

                        <td className="p-4">
                          {renderLocation(record.checkOutLocation)}
                        </td>

                        <td className="p-4">

                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            record.status === 'Present'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-orange-100 text-orange-700'
                          }`}>

                            {record.status}

                          </span>

                        </td>

                      </tr>

                    ))}

                </tbody>

              </table>

            </div>

          )}

        </div>


        {/* Leave History */}

        <div className="bg-white rounded-xl p-6 shadow-sm">

          <h2 className="text-xl font-bold text-slate-800 mb-5">
            Student Leave History
          </h2>

          {leaves.length === 0 ? (

            <p className="text-gray-500 text-center py-8">
              No leave applications available
            </p>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full text-left text-sm">

                <thead className="bg-slate-100 text-gray-600">

                  <tr>
                    <th className="p-4">Leave Type</th>
                    <th className="p-4">Start Date</th>
                    <th className="p-4">End Date</th>
                    <th className="p-4">Days</th>
                    <th className="p-4">Reason</th>
                    <th className="p-4">Status</th>
                  </tr>

                </thead>

                <tbody>

                  {leaves.map((leave) => (

                    <tr
                      key={leave.id}
                      className="border-b border-gray-100"
                    >

                      <td className="p-4 font-medium">
                        {leave.leaveType}
                      </td>

                      <td className="p-4">
                        {leave.startDate}
                      </td>

                      <td className="p-4">
                        {leave.endDate}
                      </td>

                      <td className="p-4">
                        {leave.days}
                      </td>

                      <td className="p-4 max-w-xs wrap-break-word">
                        {leave.reason}
                      </td>

                      <td className="p-4">

                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          leave.status === 'Approved'
                            ? 'bg-green-100 text-green-700'
                            : leave.status === 'Rejected'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-orange-100 text-orange-700'
                        }`}>

                          {leave.status}

                        </span>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>

    </TeacherLayout>

  )

}

export default InternshipMonitoring
