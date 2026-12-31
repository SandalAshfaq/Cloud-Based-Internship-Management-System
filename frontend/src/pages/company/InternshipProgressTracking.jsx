
import React, { useEffect, useState } from 'react'
import {
  TrendingUp,
  Clock,
  CalendarDays,
  FileText,
  CheckCircle,
  AlertCircle,
  Briefcase
} from 'lucide-react'

const InternshipProgressTracking = () => {
  const [offers, setOffers] = useState([])
  const [attendance, setAttendance] = useState([])
  const [reports, setReports] = useState([])
  const [leaves, setLeaves] = useState([])

  useEffect(() => {
    setOffers(JSON.parse(
      localStorage.getItem('companyGeneratedOfferLetters') || '[]'
    ))

    setAttendance(JSON.parse(
      localStorage.getItem('studentAttendance') || '[]'
    ))

    setReports(JSON.parse(
      localStorage.getItem('studentWeeklyReports') || '[]'
    ))

    setLeaves(JSON.parse(
      localStorage.getItem('studentLeaveApplications') || '[]'
    ))
  }, [])

  const getHours = record => {
    if (!record.checkIn || !record.checkOut) return 0

    const start = new Date(record.checkIn)
    const end = new Date(record.checkOut)

    const hours = (end - start) / 3600000

    return hours > 0 ? hours : 0
  }

  const totalHours = attendance.reduce(
    (total, record) => total + getHours(record),
    0
  )

  const verifiedAttendance = attendance.filter(
    record => record.verificationStatus === 'Verified'
  ).length

  const approvedReports = reports.filter(
    report => report.status === 'Approved'
  ).length

  const pendingReports = reports.filter(
    report => report.status === 'Pending'
  ).length

  const approvedLeaves = leaves.filter(
    leave => leave.status === 'Approved'
  ).length

  const internship = offers[0] || null

  const getDuration = () => {
    if (!internship?.startDate || !internship?.endDate) return 0

    const start = new Date(internship.startDate)
    const end = new Date(internship.endDate)

    if (end < start) return 0

    return Math.ceil((end - start) / 86400000) + 1
  }

  const totalDays = getDuration()
  const totalWeeks = Math.ceil(totalDays / 7)

  const progress = totalWeeks > 0
    ? Math.min(100, Math.round((approvedReports / totalWeeks) * 100))
    : 0

  const stats = [
    {
      title: 'Total Working Hours',
      value: `${totalHours.toFixed(1)} hrs`,
      icon: Clock,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      title: 'Verified Attendance',
      value: verifiedAttendance,
      icon: CheckCircle,
      color: 'text-green-600',
      bg: 'bg-green-50'
    },
    {
      title: 'Approved Reports',
      value: approvedReports,
      icon: FileText,
      color: 'text-purple-600',
      bg: 'bg-purple-50'
    },
    {
      title: 'Approved Leaves',
      value: approvedLeaves,
      icon: CalendarDays,
      color: 'text-orange-600',
      bg: 'bg-orange-50'
    }
  ]

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Internship Progress Tracking
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor internship performance, attendance and reports.
        </p>
      </div>

      {!internship && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-center gap-3">
            <AlertCircle className="text-amber-600" />
            <div>
              <p className="font-semibold text-amber-800">
                No Internship Offer Found
              </p>
              <p className="mt-1 text-sm text-amber-700">
                Generate an offer letter to view internship duration and details.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item, index) => {
          const Icon = item.icon

          return (
            <div
              key={index}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  {item.title}
                </p>
                <div className={`rounded-lg p-2 ${item.bg}`}>
                  <Icon size={20} className={item.color} />
                </div>
              </div>

              <p className="mt-4 text-2xl font-bold text-slate-800">
                {item.value}
              </p>
            </div>
          )
        })}
      </div>

      {internship && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <Briefcase className="text-indigo-600" size={22} />
            <h2 className="text-lg font-bold text-slate-800">
              Internship Details
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-xs text-slate-400">Student Name</p>
              <p className="font-semibold text-slate-800">
                {internship.studentName || 'Student'}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Roll Number</p>
              <p className="font-semibold text-slate-800">
                {internship.rollNo || 'Not provided'}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Position</p>
              <p className="font-semibold text-slate-800">
                {internship.position || 'Not provided'}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Start Date</p>
              <p className="font-semibold text-slate-800">
                {internship.startDate || 'Not provided'}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">End Date</p>
              <p className="font-semibold text-slate-800">
                {internship.endDate || 'Not provided'}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Internship Duration</p>
              <p className="font-semibold text-slate-800">
                {totalDays > 0 ? `${totalDays} days` : 'Not available'}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Overall Internship Progress
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Based on approved weekly reports.
            </p>
          </div>

          <TrendingUp className="text-indigo-600" size={25} />
        </div>

        <div className="mt-6 flex items-center justify-between">
          <span className="text-sm text-slate-500">
            Report completion
          </span>
          <span className="text-xl font-bold text-indigo-600">
            {progress}%
          </span>
        </div>

        <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-4 flex justify-between text-xs text-slate-500">
          <span>{approvedReports} approved reports</span>
          <span>{totalWeeks} expected weeks</span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-5 text-lg font-bold text-slate-800">
          Weekly Report Summary
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-green-50 p-4">
            <p className="text-sm text-green-700">Approved</p>
            <p className="mt-2 text-2xl font-bold text-green-700">
              {approvedReports}
            </p>
          </div>

          <div className="rounded-lg bg-amber-50 p-4">
            <p className="text-sm text-amber-700">Pending</p>
            <p className="mt-2 text-2xl font-bold text-amber-700">
              {pendingReports}
            </p>
          </div>

          <div className="rounded-lg bg-slate-100 p-4">
            <p className="text-sm text-slate-600">Total Submitted</p>
            <p className="mt-2 text-2xl font-bold text-slate-800">
              {reports.length}
            </p>
          </div>
        </div>
      </div>

    </div>
  )
}

export default InternshipProgressTracking
