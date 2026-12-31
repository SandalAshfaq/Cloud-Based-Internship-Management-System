
import React, { useEffect, useState } from 'react'
import {
  CalendarDays,
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  Send,
  Trash2
} from 'lucide-react'

import DashboardLayout from '../../layouts/DashboardLayout'
import StatCard from '../../components/StatCard'

import {
  fetchStudentLeaveApplications,
  createStudentLeaveApplication,
  cancelStudentLeaveApplication
} from '../../services/studentService'

const initialForm = {
  leaveType: '',
  startDate: '',
  endDate: '',
  reason: ''
}

const LeaveApplication = () => {
  const [form, setForm] = useState(initialForm)
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadApplications = async () => {
    try {
      setLoading(true)
      const data = await fetchStudentLeaveApplications()
      setApplications(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load applications')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadApplications()
  }, [])

  const getDays = (start, end) => {
    const first = new Date(`${start}T00:00:00`)
    const last = new Date(`${end}T00:00:00`)

    return Math.round((last - first) / (1000 * 60 * 60 * 24)) + 1
  }

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')

    if (!form.leaveType || !form.startDate || !form.endDate || !form.reason.trim()) {
      setError('Please fill in all fields.')
      return
    }

    if (form.startDate > form.endDate) {
      setError('End date cannot be earlier than start date.')
      return
    }

    try {
      setSubmitting(true)

      const result = await createStudentLeaveApplication(form)

      setMessage(result.message || 'Leave application submitted successfully.')
      setForm(initialForm)

      await loadApplications()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to submit leave application.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = async (id) => {
    setMessage('')
    setError('')

    try {
      const result = await cancelStudentLeaveApplication(id)

      setMessage(result.message || 'Leave application cancelled successfully.')
      await loadApplications()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to cancel application.')
    }
  }

  const total = applications.length
  const pending = applications.filter(a => a.status === 'Pending').length
  const approved = applications.filter(a => a.status === 'Approved').length
  const rejected = applications.filter(a => a.status === 'Rejected').length

  const getStatusStyle = (status) => {
    if (status === 'Approved') return 'bg-green-100 text-green-700'
    if (status === 'Rejected') return 'bg-red-100 text-red-700'
    return 'bg-yellow-100 text-yellow-700'
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">

        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Leave Applications
          </h1>
          <p className="mt-2 text-slate-500">
            Submit and track your internship leave requests.
          </p>
        </div>

        {message && (
          <div className="rounded-xl bg-green-50 border border-green-200 p-4 text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCard
            title="Total Applications"
            value={total}
            icon={ClipboardList}
            color="blue"
          />
          <StatCard
            title="Pending"
            value={pending}
            icon={Clock}
            color="yellow"
          />
          <StatCard
            title="Approved"
            value={approved}
            icon={CheckCircle2}
            color="green"
          />
          <StatCard
            title="Rejected"
            value={rejected}
            icon={XCircle}
            color="red"
          />
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-semibold text-slate-800 mb-6">
            Submit Leave Request
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Leave Type
              </label>

              <select
                name="leaveType"
                value={form.leaveType}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select leave type</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Casual Leave">Casual Leave</option>
                <option value="Emergency Leave">Emergency Leave</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Start Date
                </label>

                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  End Date
                </label>

                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  min={form.startDate || undefined}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Reason
              </label>

              <textarea
                name="reason"
                value={form.reason}
                onChange={handleChange}
                rows="4"
                placeholder="Explain your reason for leave..."
                className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-white font-medium hover:bg-blue-700 disabled:opacity-60"
            >
              <Send size={18} />
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>

          </form>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-semibold text-slate-800 mb-6">
            Application History
          </h2>

          {loading ? (
            <p className="text-slate-500 py-6 text-center">
              Loading applications...
            </p>
          ) : applications.length === 0 ? (
            <p className="text-slate-500 py-6 text-center">
              No leave applications found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-4">Leave Type</th>
                    <th className="p-4">Duration</th>
                    <th className="p-4">Days</th>
                    <th className="p-4">Reason</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {applications.map(application => (
                    <tr key={application.id} className="border-t border-slate-100">
                      <td className="p-4 font-medium text-slate-800">
                        {application.leaveType}
                      </td>

                      <td className="p-4 text-slate-600 whitespace-nowrap">
                        {application.startDate} – {application.endDate}
                      </td>

                      <td className="p-4 text-slate-600">
                        {getDays(application.startDate, application.endDate)}
                      </td>

                      <td className="p-4 text-slate-600 max-w-xs">
                        {application.reason}
                      </td>

                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(application.status)}`}>
                          {application.status}
                        </span>
                      </td>

                      <td className="p-4">
                        {application.status === 'Pending' && (
                          <button
                            onClick={() => handleCancel(application.id)}
                            className="flex items-center gap-1 text-red-600 hover:text-red-800 font-medium"
                          >
                            <Trash2 size={16} />
                            Cancel
                          </button>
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
    </DashboardLayout>
  )
}

export default LeaveApplication
