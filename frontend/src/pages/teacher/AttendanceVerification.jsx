
import React, { useEffect, useState } from 'react'

import {
  CalendarDays,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Users
} from 'lucide-react'

import TeacherLayout from '../../layouts/TeacherLayout'

import {
  fetchTeacherAttendance,
  updateTeacherAttendanceStatus
} from '../../services/teacherService'

const AttendanceVerification = () => {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [filter, setFilter] = useState('All')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadAttendance = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await fetchTeacherAttendance()
      setRecords(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load student attendance records.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAttendance()
  }, [])

  const handleVerification = async (id, status) => {
    try {
      setUpdatingId(id)
      setMessage('')
      setError('')

      const response = await updateTeacherAttendanceStatus(id, status)

      setMessage(
        response.message ||
        `Attendance ${status.toLowerCase()} successfully.`
      )

      await loadAttendance()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update attendance.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const pendingCount = records.filter(
    record => record.verificationStatus === 'Pending'
  ).length

  const verifiedCount = records.filter(
    record => record.verificationStatus === 'Verified'
  ).length

  const rejectedCount = records.filter(
    record => record.verificationStatus === 'Rejected'
  ).length

  const filteredRecords = records.filter(record => {
    if (filter === 'All') return true
    return record.verificationStatus === filter
  })

  const formatDate = value => {
    if (!value) return 'N/A'
    return new Date(value).toLocaleDateString()
  }

  const formatTime = value => {
    if (!value) return 'Not recorded'

    return new Date(value).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const statusStyle = status => {
    if (status === 'Verified') {
      return 'bg-green-100 text-green-700'
    }

    if (status === 'Rejected') {
      return 'bg-red-100 text-red-700'
    }

    return 'bg-amber-100 text-amber-700'
  }

  return (
    <TeacherLayout>
      <div className="w-full space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Attendance Verification
            </h1>

            <p className="text-sm text-slate-500 mt-1">
              Review and verify attendance records of all registered students.
            </p>
          </div>

          <button
            onClick={loadAttendance}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Messages */}
        {message && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Total Records</p>
              <Users className="text-indigo-600" size={22} />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-slate-800">
              {records.length}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Pending</p>
              <Clock className="text-amber-500" size={22} />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-slate-800">
              {pendingCount}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Verified</p>
              <CheckCircle2 className="text-green-600" size={22} />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-slate-800">
              {verifiedCount}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Rejected</p>
              <XCircle className="text-red-600" size={22} />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-slate-800">
              {rejectedCount}
            </h2>
          </div>

        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          {['All', 'Pending', 'Verified', 'Rejected'].map(item => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                filter === item
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Attendance Records */}
        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <RefreshCw
              className="mx-auto animate-spin text-indigo-600"
              size={28}
            />

            <p className="mt-3 text-sm text-slate-500">
              Loading attendance records...
            </p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <CalendarDays
              className="mx-auto text-slate-400"
              size={40}
            />

            <h3 className="mt-4 font-semibold text-slate-800">
              No attendance records found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Student attendance records will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRecords.map(record => (
              <div
                key={record.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">

                  <div className="space-y-3">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-800">
                        {record.studentName || 'Student'}
                      </h3>

                      <p className="text-sm text-slate-500">
                        {record.studentEmail || 'No email available'}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                      <span className="flex items-center gap-2">
                        <CalendarDays size={16} />
                        {formatDate(record.attendanceDate)}
                      </span>

                      <span className="flex items-center gap-2">
                        <Clock size={16} />
                        Check-in: {formatTime(record.checkIn)}
                      </span>

                      <span className="flex items-center gap-2">
                        <Clock size={16} />
                        Check-out: {formatTime(record.checkOut)}
                      </span>
                    </div>

                    <div className="space-y-2 text-sm text-slate-500">
                      <p className="flex items-start gap-2">
                        <MapPin size={16} className="mt-0.5 shrink-0" />
                        Check-in Location: {record.checkInLocation || 'Not provided'}
                      </p>

                      <p className="flex items-start gap-2">
                        <MapPin size={16} className="mt-0.5 shrink-0" />
                        Check-out Location: {record.checkOutLocation || 'Not provided'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-3 lg:items-end">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(record.verificationStatus)}`}
                    >
                      {record.verificationStatus || 'Pending'}
                    </span>

                    {record.verificationStatus === 'Pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            handleVerification(record.id, 'Verified')
                          }
                          disabled={updatingId === record.id}
                          className="flex items-center gap-1 rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          <CheckCircle2 size={16} />
                          Verify
                        </button>

                        <button
                          onClick={() =>
                            handleVerification(record.id, 'Rejected')
                          }
                          disabled={updatingId === record.id}
                          className="flex items-center gap-1 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          <XCircle size={16} />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </TeacherLayout>
  )
}

export default AttendanceVerification
