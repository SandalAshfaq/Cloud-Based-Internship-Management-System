
import React, { useEffect, useState } from 'react'
import {
  CheckCircle,
  XCircle,
  CalendarDays,
  Clock,
  Search
} from 'lucide-react'

import {
  fetchCompanyLeaveRequests,
  updateCompanyLeaveRequest
} from '../../services/companyService'

const LeaveRequests = () => {
  const [requests, setRequests] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(false)
  const [updatingId, setUpdatingId] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadRequests = async () => {
    setLoading(true)
    setError('')

    try {
      const data = await fetchCompanyLeaveRequests()
      setRequests(data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load leave requests'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [])

  const updateStatus = async (id, status) => {
    setUpdatingId(id)
    setMessage('')
    setError('')

    try {
      const result = await updateCompanyLeaveRequest(id, status)

      setRequests(previous =>
        previous.map(request =>
          request.id === id
            ? {
                ...request,
                status,
                reviewedAt: new Date().toISOString()
              }
            : request
        )
      )

      setMessage(result.message || `Leave request ${status} successfully`)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update leave request'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const filteredRequests = requests.filter(request => {
    const matchesSearch =
      `${request.reason || ''} ${request.studentName || ''} ${request.studentEmail || ''}`
        .toLowerCase()
        .includes(search.toLowerCase())

    const matchesFilter =
      filter === 'All' || request.status === filter

    return matchesSearch && matchesFilter
  })

  const getDays = (request) => {
    if (!request.startDate || !request.endDate) return 0

    const start = new Date(request.startDate)
    const end = new Date(request.endDate)

    return Math.max(
      0,
      Math.round((end - start) / 86400000) + 1
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Leave Requests
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review and manage student leave applications.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: 'Total Requests',
            value: requests.length,
            icon: CalendarDays
          },
          {
            label: 'Pending',
            value: requests.filter(r => r.status === 'Pending').length,
            icon: Clock
          },
          {
            label: 'Approved',
            value: requests.filter(r => r.status === 'Approved').length,
            icon: CheckCircle
          }
        ].map((item, index) => {
          const Icon = item.icon

          return (
            <div
              key={index}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{item.label}</p>
                <Icon size={20} className="text-indigo-600" />
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-800">
                {item.value}
              </p>
            </div>
          )
        })}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search leave requests..."
            className="w-full rounded-lg border border-slate-200 bg-white py-3 pl-10 pr-4 outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none"
        >
          <option value="All">All Requests</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {message && (
        <div className="rounded-lg bg-green-50 p-4 text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {loading ? (
          <div className="p-10 text-center text-slate-500">
            Loading leave requests...
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="p-10 text-center">
            <CalendarDays size={35} className="mx-auto text-slate-300" />
            <p className="mt-3 font-medium text-slate-600">
              No leave requests found
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-4">Student</th>
                  <th className="p-4">Leave Details</th>
                  <th className="p-4">Duration</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredRequests.map(request => (
                  <tr key={request.id}>
                    <td className="p-4">
                      <p className="font-semibold text-slate-800">
                        {request.studentName || 'Student'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {request.studentEmail || 'Email unavailable'}
                      </p>
                    </td>

                    <td className="p-4">
                      <p className="font-medium text-slate-700">
                        General Leave
                      </p>
                      <p className="mt-1 max-w-xs text-xs text-slate-500">
                        {request.reason || 'No reason provided'}
                      </p>
                      <p className="mt-2 text-xs text-slate-400">
                        {String(request.startDate).slice(0, 10)} to{' '}
                        {String(request.endDate).slice(0, 10)}
                      </p>
                    </td>

                    <td className="p-4">
                      {getDays(request)} days
                    </td>

                    <td className="p-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                        request.status === 'Approved'
                          ? 'bg-green-100 text-green-700'
                          : request.status === 'Rejected'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}>
                        {request.status || 'Pending'}
                      </span>
                    </td>

                    <td className="p-4">
                      {request.status === 'Pending' ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => updateStatus(request.id, 'Approved')}
                            disabled={updatingId !== null}
                            className="rounded-lg bg-green-600 p-2 text-white hover:bg-green-700 disabled:opacity-50"
                            title="Approve"
                          >
                            <CheckCircle size={17} />
                          </button>

                          <button
                            onClick={() => updateStatus(request.id, 'Rejected')}
                            disabled={updatingId !== null}
                            className="rounded-lg bg-red-600 p-2 text-white hover:bg-red-700 disabled:opacity-50"
                            title="Reject"
                          >
                            <XCircle size={17} />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">
                          Reviewed
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default LeaveRequests
