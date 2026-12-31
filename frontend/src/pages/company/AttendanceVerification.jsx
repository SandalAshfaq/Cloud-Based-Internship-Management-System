
import React, { useEffect, useState } from 'react'
import {
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  CalendarDays,
  MapPin,
  LoaderCircle,
  Users
} from 'lucide-react'

import {
  fetchCompanyAttendance,
  updateAttendanceVerification
} from '../../services/companyService'

const AttendanceVerification = () => {
  const [records, setRecords] = useState([])
  const [search, setSearch] = useState('')
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [filter, setFilter] = useState('All')

  const loadAttendance = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await fetchCompanyAttendance()
      setRecords(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Attendance error:', err)
      setError(
        err.response?.data?.message ||
        'Unable to load attendance records.'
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
      setError('')
      setMessage('')

      const response = await updateAttendanceVerification(id, status)

      setMessage(
        response.message ||
        `Attendance ${status.toLowerCase()} successfully.`
      )

      setSelectedRecord(null)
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

  const filteredRecords = records.filter(record => {
    const name = (record.studentName || '').toLowerCase()
    const email = (record.studentEmail || '').toLowerCase()
    const query = search.toLowerCase()

    const matchesSearch =
      name.includes(query) || email.includes(query)

    const matchesFilter =
      filter === 'All' || record.verificationStatus === filter

    return matchesSearch && matchesFilter
  })

  const pendingCount = records.filter(
    record => record.verificationStatus === 'Pending'
  ).length

  const verifiedCount = records.filter(
    record => record.verificationStatus === 'Verified'
  ).length

  const rejectedCount = records.filter(
    record => record.verificationStatus === 'Rejected'
  ).length

  const formatDate = value => {
    if (!value) return 'N/A'
    return new Date(value).toLocaleDateString()
  }

  const formatTime = value => {
    if (!value) return 'N/A'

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
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
            <Clock size={26} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Attendance Verification
            </h1>

            <p className="text-sm text-slate-500">
              Review and verify internship attendance submitted by students.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-blue-50 px-4 py-3">
          <p className="text-xs text-blue-600">
            Total Attendance Records
          </p>

          <p className="text-2xl font-bold text-blue-800">
            {records.length}
          </p>
        </div>

      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Pending</p>
          <p className="mt-2 text-2xl font-bold text-amber-600">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Verified</p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {verifiedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Rejected</p>
          <p className="mt-2 text-2xl font-bold text-red-600">
            {rejectedCount}
          </p>
        </div>

      </div>

      {/* Search and Filter */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="flex flex-col gap-4 md:flex-row">

          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by student name or email..."
              className="w-full rounded-xl border border-slate-300 py-3 pl-11 pr-4 outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          >
            <option value="All">All Records</option>
            <option value="Pending">Pending</option>
            <option value="Verified">Verified</option>
            <option value="Rejected">Rejected</option>
          </select>

        </div>

      </div>

      {/* Messages */}
      {message && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (

        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <LoaderCircle
            size={32}
            className="mx-auto mb-3 animate-spin text-blue-600"
          />

          <p className="text-sm text-slate-500">
            Loading attendance records from database...
          </p>
        </div>

      ) : filteredRecords.length === 0 ? (

        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">

          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Users size={30} />
          </div>

          <h3 className="text-lg font-semibold text-slate-800">
            No Attendance Records Found
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Student attendance records will appear here after they
            check in or check out during their internship.
          </p>

          <button
            onClick={loadAttendance}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
          >
            Refresh Records
          </button>

        </div>

      ) : (

        /* Attendance Table */
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="overflow-x-auto">
            <table className="w-full text-left">

              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Check In</th>
                  <th className="px-6 py-4">Check Out</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {filteredRecords.map(record => (

                  <tr key={record.id} className="hover:bg-slate-50">

                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">
                        {record.studentName || 'Student'}
                      </p>

                      <p className="text-xs text-slate-500">
                        {record.studentEmail || 'No email'}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      <span className="flex items-center gap-2">
                        <CalendarDays size={15} />
                        {formatDate(record.attendanceDate)}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {formatTime(record.checkIn)}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {formatTime(record.checkOut)}
                    </td>

                    <td className="px-6 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(record.verificationStatus)}`}>
                        {record.verificationStatus || 'Pending'}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">

                        <button
                          onClick={() => setSelectedRecord(record)}
                          title="View details"
                          className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                        >
                          <Search size={17} />
                        </button>

                        {record.verificationStatus === 'Pending' && (
                          <>
                            <button
                              onClick={() => handleVerification(record.id, 'Verified')}
                              disabled={updatingId === record.id}
                              title="Verify attendance"
                              className="rounded-lg bg-green-50 p-2 text-green-600 hover:bg-green-100 disabled:opacity-50"
                            >
                              <CheckCircle2 size={17} />
                            </button>

                            <button
                              onClick={() => handleVerification(record.id, 'Rejected')}
                              disabled={updatingId === record.id}
                              title="Reject attendance"
                              className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:opacity-50"
                            >
                              <XCircle size={17} />
                            </button>
                          </>
                        )}

                      </div>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>
          </div>

        </div>

      )}

      {/* Details Modal */}
      {selectedRecord && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                Attendance Details
              </h2>

              <button
                onClick={() => setSelectedRecord(null)}
                className="rounded-lg px-3 py-1 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-sm">

              <Detail label="Student Name" value={selectedRecord.studentName} />
              <Detail label="Student Email" value={selectedRecord.studentEmail} />
              <Detail label="Attendance Date" value={formatDate(selectedRecord.attendanceDate)} />
              <Detail label="Check In" value={formatTime(selectedRecord.checkIn)} />
              <Detail label="Check Out" value={formatTime(selectedRecord.checkOut)} />
              <Detail label="Status" value={selectedRecord.verificationStatus} />

              <div className="border-b border-slate-100 pb-3">
                <p className="mb-2 text-slate-500">Check-in Location</p>
                <p className="flex items-start gap-2 font-medium text-slate-800">
                  <MapPin size={17} className="shrink-0" />
                  {selectedRecord.checkInLocation || 'Not provided'}
                </p>
              </div>

              <div className="border-b border-slate-100 pb-3">
                <p className="mb-2 text-slate-500">Check-out Location</p>
                <p className="flex items-start gap-2 font-medium text-slate-800">
                  <MapPin size={17} className="shrink-0" />
                  {selectedRecord.checkOutLocation || 'Not provided'}
                </p>
              </div>

            </div>

            {selectedRecord.verificationStatus === 'Pending' && (
              <div className="mt-6 flex gap-3">

                <button
                  onClick={() => handleVerification(selectedRecord.id, 'Verified')}
                  disabled={updatingId === selectedRecord.id}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                >
                  <CheckCircle2 size={18} />
                  Verify
                </button>

                <button
                  onClick={() => handleVerification(selectedRecord.id, 'Rejected')}
                  disabled={updatingId === selectedRecord.id}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  <XCircle size={18} />
                  Reject
                </button>

              </div>
            )}

          </div>

        </div>

      )}

    </div>
  )
}

const Detail = ({ label, value }) => (
  <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
    <span className="text-slate-500">{label}</span>
    <span className="text-right font-medium text-slate-800">
      {value || 'N/A'}
    </span>
  </div>
)

export default AttendanceVerification
