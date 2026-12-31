
import React, { useEffect, useState } from 'react'
import {
  FileText,
  Search,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react'

import { fetchAdminWeeklyReports } from '../../services/adminService'

const ReportsManagement = () => {
  const [reports, setReports] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadReports = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await fetchAdminWeeklyReports()
        setReports(data)
      } catch (err) {
        console.error('Reports loading error:', err)
        setError(
          err.response?.data?.message ||
          'Failed to load weekly reports.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadReports()
  }, [])

  const filteredReports = reports.filter(report => {
    const matchesSearch =
      `${report.studentName || ''} ${report.studentEmail || ''} ${report.week || ''} ${report.tasks || ''}`
        .toLowerCase()
        .includes(search.toLowerCase())

    const matchesFilter =
      filter === 'All' || report.status === filter

    return matchesSearch && matchesFilter
  })

  const stats = [
    {
      label: 'Total Reports',
      value: reports.length,
      icon: FileText
    },
    {
      label: 'Pending',
      value: reports.filter(r => r.status === 'Pending').length,
      icon: Clock
    },
    {
      label: 'Approved',
      value: reports.filter(r => r.status === 'Approved').length,
      icon: CheckCircle
    },
    {
      label: 'Rejected',
      value: reports.filter(r => r.status === 'Rejected').length,
      icon: XCircle
    }
  ]

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">
          Reports Management
        </h1>
        <p className="mt-2 text-slate-500">
          View and monitor student weekly internship reports.
        </p>
      </div>

      {loading ? (
        <div className="rounded-xl border bg-white p-10 text-center text-slate-500">
          Loading reports...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error}
        </div>
      ) : (
        <>
          <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat, index) => {
              const Icon = stat.icon

              return (
                <div key={index} className="rounded-xl border bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">{stat.label}</p>
                      <h2 className="mt-2 text-3xl font-bold text-slate-800">
                        {stat.value}
                      </h2>
                    </div>
                    <Icon className="text-orange-600" size={28} />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <h2 className="text-xl font-semibold text-slate-800">
                Submitted Weekly Reports
              </h2>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="flex items-center gap-2 rounded-lg border px-3">
                  <Search size={18} className="text-slate-400" />
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search reports..."
                    className="w-full py-2 outline-none"
                  />
                </div>

                <select
                  value={filter}
                  onChange={e => setFilter(e.target.value)}
                  className="rounded-lg border px-3 py-2"
                >
                  <option>All</option>
                  <option>Pending</option>
                  <option>Approved</option>
                  <option>Rejected</option>
                </select>
              </div>
            </div>

            {filteredReports.length === 0 ? (
              <div className="py-12 text-center text-slate-500">
                <FileText size={40} className="mx-auto mb-3 text-slate-300" />
                No reports found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="p-3">Student</th>
                      <th className="p-3">Week</th>
                      <th className="p-3">Tasks</th>
                      <th className="p-3">Hours</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Submitted</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredReports.map((report, index) => (
                      <tr key={report.id || index} className="border-t">
                        <td className="p-3">
                          <p className="font-medium text-slate-800">
                            {report.studentName || 'Student'}
                          </p>
                          <p className="text-xs text-slate-500">
                            {report.studentEmail || ''}
                          </p>
                        </td>

                        <td className="p-3 font-medium">
                          Week {report.week || '-'}
                        </td>

                        <td className="max-w-xs p-3">
                          <p className="truncate">{report.tasks || '-'}</p>
                        </td>

                        <td className="p-3">{report.hours || 0}</td>

                        <td className="p-3">
                          <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                            report.status === 'Approved'
                              ? 'bg-green-100 text-green-700'
                              : report.status === 'Rejected'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            {report.status || 'Pending'}
                          </span>
                        </td>

                        <td className="p-3">
                          {report.submittedAt
                            ? new Date(report.submittedAt).toLocaleDateString()
                            : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default ReportsManagement
