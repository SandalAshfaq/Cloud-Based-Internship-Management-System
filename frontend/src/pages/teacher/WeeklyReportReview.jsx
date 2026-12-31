
import React, { useEffect, useState } from 'react'

import {
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  UserRound,
  CalendarDays,
  FileText,
  Search,
  Eye,
  Download,
  RefreshCw
} from 'lucide-react'

import TeacherLayout from '../../layouts/TeacherLayout'
import StatCard from '../../components/StatCard'

import {
  fetchTeacherWeeklyReports,
  updateWeeklyReportStatus
} from '../../services/teacherService'

const WeeklyReportReview = () => {
  const [reports, setReports] = useState([])
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [feedback, setFeedback] = useState({})
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [reviewingId, setReviewingId] = useState(null)
  const [selectedReport, setSelectedReport] = useState(null)

  // Load reports from MySQL
  const loadReports = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await fetchTeacherWeeklyReports()
      setReports(data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load weekly reports'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReports()
  }, [])

  // Search and Filter
  const filteredReports = reports.filter(report => {
    const matchesStatus =
      filter === 'All' || report.status === filter

    const query = search.trim().toLowerCase()

    const matchesSearch = [
      report.studentName,
      report.studentEmail,
      `Week ${report.week}`,
      report.tasks,
      report.skills
    ].some(value =>
      String(value || '').toLowerCase().includes(query)
    )

    return matchesStatus && matchesSearch
  })

  // Approve or Reject
  const handleReview = async (id, status) => {
    setMessage('')
    setError('')

    const comment = feedback[id]?.trim() || ''

    if (status === 'Rejected' && !comment) {
      setError('Please provide a reason for rejection.')
      return
    }

    const confirmed = window.confirm(
      `Are you sure you want to mark this report as ${status}?`
    )

    if (!confirmed) return

    try {
      setReviewingId(id)

      await updateWeeklyReportStatus(
        id,
        status,
        comment
      )

      setReports(previous =>
        previous.map(report =>
          report.id === id
            ? {
                ...report,
                status,
                feedback: comment,
                reviewedAt: new Date().toISOString()
              }
            : report
        )
      )

      setMessage(
        `Weekly report ${status.toLowerCase()} successfully!`
      )

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update weekly report'
      )
    } finally {
      setReviewingId(null)
    }
  }

  // PDF View
  const viewPDF = report => {
    if (!report.fileData) {
      setError('PDF document is not available.')
      return
    }

    try {
      const link = document.createElement('a')
      link.href = report.fileData
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      link.click()
    } catch {
      setError('Unable to open PDF.')
    }
  }

  // PDF Download
  const downloadPDF = report => {
    if (!report.fileData) {
      setError('PDF document is not available.')
      return
    }

    const link = document.createElement('a')
    link.href = report.fileData
    link.download = report.fileName || 'Weekly-Report.pdf'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const stats = [
    {
      title: 'Total Reports',
      value: reports.length,
      icon: ClipboardList,
      color: 'bg-blue-100 text-blue-600',
      description: 'Submitted weekly reports'
    },
    {
      title: 'Pending Reports',
      value: reports.filter(item => item.status === 'Pending').length,
      icon: Clock,
      color: 'bg-orange-100 text-orange-600',
      description: 'Awaiting teacher review'
    },
    {
      title: 'Approved Reports',
      value: reports.filter(item => item.status === 'Approved').length,
      icon: CheckCircle2,
      color: 'bg-green-100 text-green-600',
      description: 'Successfully approved'
    },
    {
      title: 'Rejected Reports',
      value: reports.filter(item => item.status === 'Rejected').length,
      icon: XCircle,
      color: 'bg-red-100 text-red-600',
      description: 'Reports rejected'
    }
  ]

  const statusStyles = {
    Pending: 'bg-orange-100 text-orange-700',
    Approved: 'bg-green-100 text-green-700',
    Rejected: 'bg-red-100 text-red-700'
  }

  return (
    <TeacherLayout>
      <div className="space-y-6">

        {/* Page Heading */}
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              Weekly Report Review
            </h1>
            <p className="text-gray-500 mt-2">
              Review and evaluate student internship reports
            </p>
          </div>

          <button
            onClick={loadReports}
            disabled={loading}
            className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {stats.map(stat => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl p-5 shadow-sm space-y-4">
          <div className="relative">
            <Search
              size={20}
              className="absolute left-4 top-3.5 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search student, week or skills..."
              className="w-full border border-gray-300 rounded-lg pl-12 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            {['All', 'Pending', 'Approved', 'Rejected'].map(status => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-5 py-2 rounded-lg font-medium cursor-pointer ${
                  filter === status
                    ? 'bg-blue-700 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Messages */}
        {message && (
          <div className="bg-green-50 text-green-700 p-4 rounded-lg flex items-center gap-3">
            <CheckCircle2 size={22} />
            {message}
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm">
            <RefreshCw size={35} className="mx-auto animate-spin text-blue-600" />
            <p className="text-gray-500 mt-4">
              Loading weekly reports...
            </p>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm">
            <ClipboardList size={50} className="mx-auto text-gray-300" />
            <p className="text-gray-500 mt-4">
              No weekly reports found
            </p>
          </div>
        ) : (
          filteredReports.map(report => (
            <div
              key={report.id}
              className="bg-white rounded-xl p-6 shadow-sm space-y-6"
            >

              {/* Report Header */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="bg-blue-100 text-blue-700 p-4 rounded-xl">
                    <ClipboardList size={28} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-slate-800">
                      Week {report.week} Report
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Submitted on {
                        report.submittedAt
                          ? new Date(report.submittedAt).toLocaleString()
                          : 'Not available'
                      }
                    </p>
                  </div>
                </div>

                <span className={`px-4 py-2 rounded-full text-xs font-semibold ${
                  statusStyles[report.status] || statusStyles.Pending
                }`}>
                  {report.status}
                </span>
              </div>

              {/* Student Information */}
              <div className="bg-blue-50 rounded-xl p-5">
                <div className="flex items-center gap-3 mb-4">
                  <UserRound size={23} className="text-blue-700" />
                  <h3 className="font-bold text-slate-800">
                    Student Information
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    ['Student Name', report.studentName],
                    ['Email', report.studentEmail],
                    ['Student ID', report.studentId],
                    ['Report Week', `Week ${report.week}`]
                  ].map(([label, value]) => (
                    <div key={label}>
                      <p className="text-sm text-gray-500">{label}</p>
                      <p className="font-semibold text-slate-800 mt-1">
                        {value || 'Not available'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Duration */}
              <div className="bg-slate-50 rounded-xl p-5">
                <div className="flex items-center gap-3 mb-4">
                  <CalendarDays size={22} className="text-blue-600" />
                  <h3 className="font-bold text-slate-800">
                    Report Duration
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    ['Start Date', report.startDate],
                    ['End Date', report.endDate],
                    ['Working Hours', `${report.hours || 0} Hours`]
                  ].map(([label, value]) => (
                    <div key={label}>
                      <p className="text-sm text-gray-500">{label}</p>
                      <p className="font-semibold text-slate-800 mt-1">
                        {value || 'Not available'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Report Content */}
              {[
                ['Tasks Completed', report.tasks],
                ['Skills Learned', report.skills],
                ['Challenges Faced', report.challenges],
                ['Plan for Next Week', report.nextWeekPlan]
              ].map(([label, value]) => (
                <div key={label}>
                  <h3 className="font-semibold text-slate-800 mb-2">
                    {label}
                  </h3>
                  <p className="bg-slate-50 rounded-lg p-4 text-gray-600 whitespace-pre-wrap wrap-break-word">
                    {value || 'No details provided'}
                  </p>
                </div>
              ))}

              {/* Attached PDF */}
              <div>
                <h3 className="font-semibold text-slate-800 mb-3">
                  Attached Document
                </h3>

                {report.fileName ? (
                  <div className="bg-blue-50 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText size={28} className="text-blue-600 shrink-0" />
                      <p className="font-medium text-blue-700 break-all">
                        {report.fileName}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => viewPDF(report)}
                        className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                      >
                        <Eye size={17} />
                        View
                      </button>

                      <button
                        onClick={() => downloadPDF(report)}
                        className="bg-slate-700 hover:bg-slate-800 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                      >
                        <Download size={17} />
                        Download
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    No PDF document attached
                  </p>
                )}
              </div>

              {/* Teacher Review */}
              {report.status === 'Pending' ? (
                <>
                  <div>
                    <label className="block font-semibold text-slate-800 mb-3">
                      Teacher Feedback
                    </label>

                    <textarea
                      rows={4}
                      value={feedback[report.id] || ''}
                      onChange={e =>
                        setFeedback(previous => ({
                          ...previous,
                          [report.id]: e.target.value
                        }))
                      }
                      placeholder="Enter your feedback and suggestions. Required for rejection."
                      className="w-full border border-gray-300 rounded-lg p-4 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => handleReview(report.id, 'Approved')}
                      disabled={reviewingId === report.id}
                      className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-semibold disabled:opacity-50"
                    >
                      <CheckCircle2 size={20} />
                      Approve Report
                    </button>

                    <button
                      onClick={() => handleReview(report.id, 'Rejected')}
                      disabled={reviewingId === report.id}
                      className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-semibold disabled:opacity-50"
                    >
                      <XCircle size={20} />
                      Reject Report
                    </button>
                  </div>
                </>
              ) : (
                <div className={`rounded-xl p-5 ${
                  report.status === 'Approved' ? 'bg-green-50' : 'bg-red-50'
                }`}>
                  <h3 className="font-bold text-slate-800 mb-3">
                    Teacher Feedback
                  </h3>

                  <p className="text-gray-700 whitespace-pre-wrap wrap-break-word">
                    {report.feedback || 'No additional feedback provided'}
                  </p>
                </div>
              )}

            </div>
          ))
        )}

      </div>

      <div className="hidden">
        {selectedReport?.id}
      </div>
    </TeacherLayout>
  )
}

export default WeeklyReportReview
