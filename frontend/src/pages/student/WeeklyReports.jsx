import React, { useState, useEffect } from 'react'
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  FileText,
  UploadCloud,
  Send,
  Trash2,
  Pencil,
  Eye,
  X,
  Download,
  RefreshCw
} from 'lucide-react'

import DashboardLayout from '../../layouts/DashboardLayout'
import StatCard from '../../components/StatCard'

import {
  fetchStudentWeeklyReports,
  createStudentWeeklyReport,
  updateStudentWeeklyReport,
  deleteStudentWeeklyReport
} from '../../services/studentService'

const WeeklyReports = () => {

  const initialForm = {
    week: '',
    startDate: '',
    endDate: '',
    hours: '',
    tasks: '',
    skills: '',
    challenges: '',
    nextWeekPlan: ''
  }

  const [form, setForm] = useState(initialForm)
  const [file, setFile] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [selectedReport, setSelectedReport] = useState(null)
  const [fileKey, setFileKey] = useState(0)
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const inputStyle =
    'w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500'

  const textFields = [
    {
      name: 'tasks',
      label: 'Tasks Completed',
      placeholder: 'Describe the tasks you completed this week...'
    },
    {
      name: 'skills',
      label: 'Skills Learned',
      placeholder: 'Describe the new skills and technologies learned...'
    },
    {
      name: 'challenges',
      label: 'Challenges Faced',
      placeholder: 'Describe the challenges you faced...'
    },
    {
      name: 'nextWeekPlan',
      label: 'Plan for Next Week',
      placeholder: 'Describe your goals for next week...'
    }
  ]

  // Fetch reports from MySQL
  const loadReports = async () => {
    try {
      setLoading(true)

      const data = await fetchStudentWeeklyReports()
      setReports(data)

      // Update selected report if modal is open
      if (selectedReport) {
        const updated = data.find(
          (report) => report.id === selectedReport.id
        )

        setSelectedReport(updated || null)
      }

    } catch (err) {
      console.error('FETCH REPORTS ERROR:', err)
      setError('Unable to load weekly reports')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReports()
  }, [])

  // Handle form changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })

    setMessage('')
    setError('')
  }

  // Handle PDF selection
  const handleFile = (e) => {
    const selectedFile = e.target.files[0]

    setError('')
    setMessage('')

    if (!selectedFile) return

    if (selectedFile.type !== 'application/pdf') {
      setError('Please select a PDF file only')
      setFile(null)
      e.target.value = ''
      return
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('File size must not exceed 5 MB')
      setFile(null)
      e.target.value = ''
      return
    }

    setFile(selectedFile)
  }

  // Convert PDF to Base64
  const convertFileToBase64 = (selectedFile) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()

      reader.onload = () => resolve(reader.result)
      reader.onerror = () => reject(
        new Error('Unable to read PDF file')
      )

      reader.readAsDataURL(selectedFile)
    })
  }

  // Reset form
  const resetForm = () => {
    setForm(initialForm)
    setFile(null)
    setEditingId(null)
    setFileKey((previous) => previous + 1)
  }

  // Submit or update report
  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setMessage('')

    if (!form.week) {
      setError('Please select a week number')
      return
    }

    if (form.endDate < form.startDate) {
      setError('End date cannot be before start date')
      return
    }

    if (
      Number(form.hours) <= 0 ||
      Number(form.hours) > 168
    ) {
      setError('Please enter valid working hours')
      return
    }

    if (!form.tasks.trim() || !form.skills.trim()) {
      setError('Please enter completed tasks and learned skills')
      return
    }

    const duplicateWeek = reports.some(
      (report) =>
        Number(report.week) === Number(form.week) &&
        String(report.id) !== String(editingId)
    )

    if (duplicateWeek) {
      setError('A report for this week already exists')
      return
    }

    const existingReport = reports.find(
      (report) => String(report.id) === String(editingId)
    )

    if (
      editingId &&
      !['Pending', 'Rejected'].includes(existingReport?.status)
    ) {
      setError('Only pending or rejected reports can be edited')
      return
    }

    try {
      setSubmitting(true)

      let fileData = null
      let fileName = null

      if (file) {
        fileData = await convertFileToBase64(file)
        fileName = file.name
      }

      const reportData = {
        ...form,
        week: Number(form.week),
        hours: Number(form.hours),
        challenges: form.challenges || '',
        nextWeekPlan: form.nextWeekPlan || '',
        fileName,
        fileData
      }

      if (editingId) {
        await updateStudentWeeklyReport(editingId, reportData)
        setMessage('Weekly report updated and resubmitted successfully!')
      } else {
        await createStudentWeeklyReport(reportData)
        setMessage('Weekly report submitted successfully!')
      }

      resetForm()
      await loadReports()

    } catch (err) {
      console.error('SAVE WEEKLY REPORT ERROR:', err)

      setError(
        err.response?.data?.message ||
        'Unable to save weekly report. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  // Edit pending report
  // Edit pending or rejected report
  const handleEdit = (report) => {
    if (!['Pending', 'Rejected'].includes(report.status)) return

    setForm({
      week: String(report.week),
      startDate: report.startDate?.slice(0, 10) || '',
      endDate: report.endDate?.slice(0, 10) || '',
      hours: String(report.hours),
      tasks: report.tasks || '',
      skills: report.skills || '',
      challenges: report.challenges || '',
      nextWeekPlan: report.nextWeekPlan || ''
    })

    setEditingId(report.id)
    setFile(null)
    setFileKey((previous) => previous + 1)
    setMessage('')
    setError('')
    setSelectedReport(null)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // Delete pending report
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this report?'
    )

    if (!confirmed) return

    try {
      await deleteStudentWeeklyReport(id)

      if (String(editingId) === String(id)) {
        resetForm()
      }

      if (selectedReport?.id === id) {
        setSelectedReport(null)
      }

      setMessage('Report deleted successfully')
      setError('')

      await loadReports()

    } catch (err) {
      console.error('DELETE WEEKLY REPORT ERROR:', err)

      setError(
        err.response?.data?.message ||
        'Unable to delete report'
      )
    }
  }

  // Dynamic statistics
  const totalHours = reports.reduce(
    (total, report) => total + Number(report.hours || 0),
    0
  )

  const stats = [
    {
      title: 'Submitted Reports',
      value: reports.length,
      icon: ClipboardList,
      color: 'bg-blue-100 text-blue-600',
      description: 'Total weekly reports'
    },
    {
      title: 'Pending Review',
      value: reports.filter(
        (report) => report.status === 'Pending'
      ).length,
      icon: Clock,
      color: 'bg-orange-100 text-orange-600',
      description: 'Awaiting supervisor review'
    },
    {
      title: 'Approved Reports',
      value: reports.filter(
        (report) => report.status === 'Approved'
      ).length,
      icon: CheckCircle2,
      color: 'bg-green-100 text-green-600',
      description: 'Successfully approved reports'
    },
    {
      title: 'Total Reported Hours',
      value: `${totalHours}h`,
      icon: Clock,
      color: 'bg-purple-100 text-purple-600',
      description: 'Hours entered in weekly reports'
    }
  ]

  const statusStyles = {
    Pending: 'bg-orange-100 text-orange-700',
    Approved: 'bg-green-100 text-green-700',
    Rejected: 'bg-red-100 text-red-700'
  }

  // PDF data URL
  const getPdfUrl = (report) => {
    if (!report?.fileData) return null

    if (report.fileData.startsWith('data:')) {
      return report.fileData
    }

    return `data:application/pdf;base64,${report.fileData}`
  }

  return (
    <DashboardLayout>

      <div className="space-y-6">

        {/* Page Heading */}
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Weekly Reports
          </h1>

          <p className="text-gray-500 mt-2">
            Submit and track your internship reports
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {stats.map((stat) => (
            <StatCard
              key={stat.title}
              {...stat}
            />
          ))}
        </div>

        {/* Weekly Report Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl p-6 shadow-sm space-y-6"
        >

          <div className="flex items-center gap-3">

            <div className="bg-blue-100 text-blue-700 p-3 rounded-lg">
              <ClipboardList size={25} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                {editingId
                  ? 'Edit Weekly Report'
                  : 'Submit Weekly Report'}
              </h2>

              <p className="text-sm text-gray-500">
                Enter your weekly internship activities
              </p>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* Week Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Week Number
              </label>

              <select
                name="week"
                value={form.week}
                onChange={handleChange}
                required
                className={inputStyle}
              >
                <option value="">Select week</option>

                {Array.from(
                  { length: 12 },
                  (_, index) => index + 1
                ).map((week) => (
                  <option key={week} value={week}>
                    Week {week}
                  </option>
                ))}
              </select>
            </div>

            {/* Working Hours */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total Working Hours
              </label>

              <input
                type="number"
                name="hours"
                value={form.hours}
                onChange={handleChange}
                placeholder="e.g. 30"
                min="0.5"
                max="168"
                step="0.5"
                required
                className={inputStyle}
              />
            </div>

            {/* Start Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Week Start Date
              </label>

              <input
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                required
                className={inputStyle}
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Week End Date
              </label>

              <input
                type="date"
                name="endDate"
                value={form.endDate}
                onChange={handleChange}
                min={form.startDate || undefined}
                required
                className={inputStyle}
              />
            </div>

          </div>

          {/* Report Text Fields */}
          {textFields.map((field) => (
            <div key={field.name}>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {field.label}
              </label>

              <textarea
                name={field.name}
                value={form[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                rows={4}
                required
                className={inputStyle}
              />
            </div>
          ))}

          {/* PDF Selection */}
          <div>

            <h2 className="text-lg font-bold text-slate-800 mb-4">
              Attach Weekly Report (Optional)
            </h2>

            <label className="border-2 border-dashed border-blue-300 bg-blue-50 rounded-xl p-10 flex flex-col items-center cursor-pointer hover:bg-blue-100 transition">

              <UploadCloud
                size={40}
                className="text-blue-600"
              />

              <p className="font-semibold text-blue-700 mt-4">
                Click to select PDF report
              </p>

              <p className="text-sm text-gray-500 mt-2">
                PDF only - Maximum 5 MB
              </p>

              <input
                key={fileKey}
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFile}
                className="hidden"
              />

            </label>

            {file && (
              <div className="mt-4 bg-green-50 rounded-lg p-4 flex items-center gap-3">

                <FileText
                  size={25}
                  className="text-green-600"
                />

                <div>
                  <p className="font-medium text-green-700">
                    {file.name}
                  </p>

                  <p className="text-xs text-green-600">
                    {(file.size / 1024).toFixed(2)} KB - File selected
                  </p>
                </div>

              </div>
            )}

            {editingId && !file && reports.find(
              (report) => String(report.id) === String(editingId)
            )?.fileName && (
                <p className="mt-3 text-sm text-gray-500">
                  Existing PDF will be retained:
                  {' '}
                  {reports.find(
                    (report) => String(report.id) === String(editingId)
                  )?.fileName}
                </p>
              )}

          </div>

          {/* Success Message */}
          {message && (
            <div className="bg-green-50 text-green-700 rounded-lg p-4 flex items-center gap-3">
              <CheckCircle2 size={22} />
              {message}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 text-red-700 rounded-lg p-4">
              {error}
            </div>
          )}

          {/* Form Buttons */}
          <div className="flex flex-wrap gap-3">

            <button
              type="submit"
              disabled={submitting}
              className="bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-semibold cursor-pointer"
            >
              {submitting ? (
                <RefreshCw size={19} className="animate-spin" />
              ) : (
                <Send size={19} />
              )}

              {submitting
                ? 'Saving...'
                : editingId
                  ? 'Update Report'
                  : 'Submit Report'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={() => {
                  resetForm()
                  setMessage('')
                  setError('')
                }}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-3 rounded-lg cursor-pointer"
              >
                Cancel Edit
              </button>
            )}

          </div>

        </form>

        {/* Report History */}
        <div className="bg-white rounded-xl p-6 shadow-sm">

          <h2 className="text-xl font-bold text-slate-800 mb-5">
            Weekly Report History
          </h2>

          {loading ? (
            <div className="text-center py-12 text-gray-500">
              Loading weekly reports...
            </div>
          ) : reports.length === 0 ? (

            <div className="text-center py-12">
              <ClipboardList
                size={45}
                className="mx-auto text-gray-300"
              />

              <p className="text-gray-500 mt-4">
                No weekly reports submitted yet
              </p>
            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full text-left text-sm">

                <thead className="bg-slate-100 text-gray-600">
                  <tr>
                    <th className="p-4">Week</th>
                    <th className="p-4">Start Date</th>
                    <th className="p-4">End Date</th>
                    <th className="p-4">Hours</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {reports.map((report) => (
                    <tr
                      key={report.id}
                      className="border-b border-gray-100 hover:bg-slate-50"
                    >

                      <td className="p-4 font-semibold">
                        Week {report.week}
                      </td>

                      <td className="p-4">
                        {report.startDate?.slice(0, 10)}
                      </td>

                      <td className="p-4">
                        {report.endDate?.slice(0, 10)}
                      </td>

                      <td className="p-4">
                        {report.hours}h
                      </td>

                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyles[report.status] || 'bg-gray-100 text-gray-700'}`}>
                          {report.status}
                        </span>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-4">

                          <button
                            type="button"
                            onClick={() => setSelectedReport(report)}
                            className="text-blue-600 hover:text-blue-800 cursor-pointer"
                            title="View Report"
                            aria-label="View Report"
                          >
                            <Eye size={19} />
                          </button>

                          {/* Edit Pending or Rejected Reports */}
                          {['Pending', 'Rejected'].includes(report.status) && (
                            <button
                              type="button"
                              onClick={() => handleEdit(report)}
                              className="text-orange-600 hover:text-orange-800 cursor-pointer"
                              title={report.status === 'Rejected' ? 'Edit & Resubmit Report' : 'Edit Report'}
                              aria-label="Edit Report"
                            >
                              <Pencil size={18} />
                            </button>
                          )}

                          {/* Delete Pending Reports Only */}
                          {report.status === 'Pending' && (
                            <button
                              type="button"
                              onClick={() => handleDelete(report.id)}
                              className="text-red-600 hover:text-red-800 cursor-pointer"
                              title="Delete Report"
                              aria-label="Delete Report"
                            >
                              <Trash2 size={18} />
                            </button>
                          )}

                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          )}

        </div>

        {/* View Report Modal */}
        {selectedReport && (

          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">

            <div
              role="dialog"
              aria-modal="true"
              aria-label="Weekly Report Details"
              className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6"
            >

              <div className="flex items-center justify-between border-b border-gray-200 pb-4">

                <h2 className="text-2xl font-bold text-slate-800">
                  Week {selectedReport.week} Report
                </h2>

                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="text-gray-500 hover:text-red-600 cursor-pointer"
                  aria-label="Close Report"
                >
                  <X size={25} />
                </button>

              </div>

              <div className="space-y-5 mt-5">

                <div className="grid grid-cols-2 gap-4">

                  <div>
                    <p className="text-sm text-gray-500">Start Date</p>
                    <p className="font-semibold">
                      {selectedReport.startDate?.slice(0, 10)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">End Date</p>
                    <p className="font-semibold">
                      {selectedReport.endDate?.slice(0, 10)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Working Hours</p>
                    <p className="font-semibold">
                      {selectedReport.hours} Hours
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <p className="font-semibold">
                      {selectedReport.status}
                    </p>
                  </div>

                </div>

                {textFields.map((field) => (
                  <div key={field.name}>
                    <h3 className="font-bold text-slate-800 mb-2">
                      {field.label}
                    </h3>

                    <p className="bg-slate-50 rounded-lg p-4 text-gray-600 whitespace-pre-wrap break-words">
                      {selectedReport[field.name] || 'Not provided'}
                    </p>
                  </div>
                ))}

                {/* Attached PDF */}
                <div>
                  <h3 className="font-bold text-slate-800 mb-2">
                    Attached Document
                  </h3>

                  {selectedReport.fileData ? (
                    <div className="flex flex-wrap items-center gap-4">
                      <span className="text-blue-600">
                        {selectedReport.fileName || 'Weekly Report.pdf'}
                      </span>

                      <a
                        href={getPdfUrl(selectedReport)}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 text-blue-700 hover:underline"
                      >
                        <Eye size={17} />
                        View PDF
                      </a>

                      <a
                        href={getPdfUrl(selectedReport)}
                        download={selectedReport.fileName || 'Weekly-Report.pdf'}
                        className="flex items-center gap-2 text-green-700 hover:underline"
                      >
                        <Download size={17} />
                        Download
                      </a>
                    </div>
                  ) : (
                    <p className="text-gray-500">
                      No document attached
                    </p>
                  )}
                </div>

                {/* Teacher Feedback */}
                <div>
                  <h3 className="font-bold text-slate-800 mb-2">
                    Supervisor Feedback
                  </h3>

                  <p className="bg-slate-50 rounded-lg p-4 text-gray-600 whitespace-pre-wrap">
                    {selectedReport.feedback || 'No feedback yet'}
                  </p>
                </div>

              </div>

              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="mt-6 bg-blue-700 hover:bg-blue-800 text-white px-6 py-3 rounded-lg cursor-pointer"
              >
                Close
              </button>

            </div>

          </div>

        )}

      </div>

    </DashboardLayout>
  )
}

export default WeeklyReports