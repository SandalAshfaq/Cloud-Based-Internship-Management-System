
import React, { useState, useEffect } from 'react'
import {
  FileText,
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  Trash2,
  Download,
  Building2
} from 'lucide-react'

import DashboardLayout from '../../layouts/DashboardLayout'
import api from '../../services/api'

import {
  getStudentProfile,
  fetchTeachers,
  fetchRecommendations,
  createRecommendation,
  cancelRecommendation
} from '../../services/studentService'

import {
  generateRecommendationLetter,
  getRecommendationLetterFile
} from '../../services/letterService'

const Recommendation = () => {

  const initialForm = {
    company: '',
    position: '',
    teacherId: '',
    startDate: '',
    endDate: '',
    purpose: ''
  }

  const [form, setForm] = useState(initialForm)
  const [requests, setRequests] = useState([])
  const [teachers, setTeachers] = useState([])
  const [submittedLetters, setSubmittedLetters] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  // Load all data from MySQL
  const loadData = async () => {
    try {
      setLoading(true)

      const [teacherData, requestData, letterResponse] =
        await Promise.all([
          fetchTeachers(),
          fetchRecommendations(),
          api.get('/student/recommendation-letters')
        ])

      setTeachers(teacherData)
      setRequests(requestData)
      setSubmittedLetters(letterResponse.data.letters || [])

    } catch (err) {
      console.error(err)

      setError(
        err.response?.data?.message ||
        'Unable to load recommendation data'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })

    setMessage('')
    setError('')
  }

  // Submit recommendation request
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (form.endDate < form.startDate) {
      setError('End date cannot be before start date')
      return
    }

    try {
      setSaving(true)
      setError('')
      setMessage('')

      const response = await createRecommendation(form)

      setForm(initialForm)

      await loadData()

      setMessage(
        response.message ||
        'Recommendation request submitted successfully!'
      )

    } catch (err) {
      console.error(err)

      setError(
        err.response?.data?.message ||
        'Unable to submit recommendation request'
      )
    } finally {
      setSaving(false)
    }
  }

  // Cancel pending request
  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this request?')) {
      return
    }

    try {
      await cancelRecommendation(id)

      setRequests(prev =>
        prev.filter(request => request.id !== id)
      )

      setMessage('Request cancelled successfully')
      setError('')

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to cancel request'
      )
    }
  }

  // Download generated recommendation letter
  const handleDownloadLetter = (request) => {
    try {
      generateRecommendationLetter(
        request,
        getStudentProfile()
      )
    } catch (err) {
      alert(err.message)
    }
  }

  // Submit PDF to company through MySQL
  const handleSubmitToCompany = async (request) => {
    try {
      setSaving(true)
      setError('')
      setMessage('')

      const alreadySubmitted = submittedLetters.some(
        letter => String(letter.requestId) === String(request.id)
      )

      if (alreadySubmitted) {
        setMessage('This recommendation letter has already been submitted.')
        return
      }

      const profile = getStudentProfile()

      const generatedLetter = getRecommendationLetterFile(
        request,
        profile
      )

      if (!generatedLetter?.fileData) {
        throw new Error('Unable to generate PDF file.')
      }

      const response = await api.post(
        '/student/recommendation-letters',
        {
          requestId: request.id,
          fileName: generatedLetter.fileName,
          fileData: generatedLetter.fileData
        }
      )

      await loadData()

      setMessage(
        response.data.message ||
        `Recommendation letter submitted to ${request.company}.`
      )

    } catch (err) {
      console.error(err)

      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to submit recommendation letter'
      )
    } finally {
      setSaving(false)
    }
  }

  const isSubmitted = (requestId) => {
    return submittedLetters.some(
      letter => String(letter.requestId) === String(requestId)
    )
  }

  const statusStyles = {
    Pending: 'bg-orange-100 text-orange-700',
    Approved: 'bg-green-100 text-green-700',
    Rejected: 'bg-red-100 text-red-700'
  }

  const inputStyle =
    'w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500'

  return (
    <DashboardLayout>
      <div className="space-y-6">

        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Recommendation Letter
          </h1>
          <p className="text-gray-500 mt-2">
            Request a recommendation letter for your internship
          </p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              title: 'Pending Requests',
              status: 'Pending',
              icon: Clock,
              color: 'bg-orange-100 text-orange-600'
            },
            {
              title: 'Approved Requests',
              status: 'Approved',
              icon: CheckCircle2,
              color: 'bg-green-100 text-green-600'
            },
            {
              title: 'Rejected Requests',
              status: 'Rejected',
              icon: XCircle,
              color: 'bg-red-100 text-red-600'
            }
          ].map(item => {
            const Icon = item.icon

            return (
              <div
                key={item.title}
                className="bg-white rounded-xl p-5 shadow-sm flex items-center justify-between"
              >
                <div>
                  <p className="text-sm text-gray-500">
                    {item.title}
                  </p>
                  <h2 className="text-3xl font-bold text-slate-800 mt-2">
                    {
                      requests.filter(
                        request => request.status === item.status
                      ).length
                    }
                  </h2>
                </div>

                <div className={`p-3 rounded-xl ${item.color}`}>
                  <Icon size={26} />
                </div>
              </div>
            )
          })}
        </div>

        {/* Request Form */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-blue-100 text-blue-700 p-3 rounded-lg">
              <FileText size={25} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                New Recommendation Request
              </h2>
              <p className="text-sm text-gray-500">
                Fill in your internship details
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company Name
                </label>
                <input
                  type="text"
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  placeholder="Enter company name"
                  required
                  className={inputStyle}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Internship Position
                </label>
                <input
                  type="text"
                  name="position"
                  value={form.position}
                  onChange={handleChange}
                  placeholder="e.g. Web Development Intern"
                  required
                  className={inputStyle}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Teacher
                </label>

                <select
                  name="teacherId"
                  value={form.teacherId}
                  onChange={handleChange}
                  required
                  className={inputStyle}
                >
                  <option value="">Select a teacher</option>

                  {teachers.map(teacher => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.name} ({teacher.email})
                    </option>
                  ))}
                </select>

                {teachers.length === 0 && !loading && (
                  <p className="text-orange-600 text-sm mt-2">
                    No registered teachers found in database.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Internship Start Date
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Internship End Date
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

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Purpose of Recommendation
                </label>
                <textarea
                  name="purpose"
                  value={form.purpose}
                  onChange={handleChange}
                  placeholder="Explain why you need the recommendation letter..."
                  rows={4}
                  required
                  className={inputStyle}
                />
              </div>
            </div>

            {message && (
              <div className="bg-green-50 text-green-700 rounded-lg p-4 flex items-center gap-2">
                <CheckCircle2 size={22} />
                {message}
              </div>
            )}

            {error && (
              <div className="bg-red-50 text-red-700 rounded-lg p-4">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={saving || loading || teachers.length === 0}
              className="bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-semibold"
            >
              <Send size={19} />
              {saving ? 'Processing...' : 'Submit Request'}
            </button>
          </form>
        </div>

        {/* Request History */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800 mb-5">
            Request History
          </h2>

          {loading ? (
            <p className="text-center text-gray-500 py-10">
              Loading requests from database...
            </p>
          ) : requests.length === 0 ? (
            <div className="text-center py-12">
              <FileText size={45} className="mx-auto text-gray-300" />
              <p className="text-gray-500 mt-4">
                No recommendation requests yet
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 text-gray-600">
                  <tr>
                    <th className="p-4">Company</th>
                    <th className="p-4">Position</th>
                    <th className="p-4">Teacher</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Teacher Feedback</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {requests.map(request => (
                    <tr
                      key={request.id}
                      className="border-b border-gray-100 hover:bg-slate-50"
                    >
                      <td className="p-4 font-medium">
                        {request.company}
                      </td>
                      <td className="p-4">{request.position}</td>
                      <td className="p-4">
                        {request.teacher || 'Not assigned'}
                      </td>
                      <td className="p-4">
                        {request.submittedAt
                          ? new Date(request.submittedAt).toLocaleDateString()
                          : '—'}
                      </td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyles[request.status] || 'bg-gray-100 text-gray-700'}`}>
                          {request.status}
                        </span>
                      </td>
                      <td className="p-4 max-w-xs wrap-break-word">
                        {request.feedback || '—'}
                      </td>

                      <td className="p-4">
                        <div className="flex flex-col gap-2">

                          {request.status === 'Approved' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleDownloadLetter(request)}
                                className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-2 rounded-lg font-medium whitespace-nowrap"
                              >
                                <Download size={18} />
                                Download Letter
                              </button>

                              {isSubmitted(request.id) ? (
                                <span className="flex items-center gap-2 text-green-700 text-xs font-semibold px-2 py-2">
                                  <CheckCircle2 size={17} />
                                  Submitted to Company
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  disabled={saving}
                                  onClick={() => handleSubmitToCompany(request)}
                                  className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg font-medium whitespace-nowrap"
                                >
                                  <Building2 size={18} />
                                  {saving ? 'Submitting...' : 'Submit to Company'}
                                </button>
                              )}
                            </>
                          )}

                          {request.status === 'Rejected' && (
                            <span className="text-gray-400">—</span>
                          )}

                          {request.status === 'Pending' && (
                            <button
                              type="button"
                              onClick={() => handleCancel(request.id)}
                              className="flex items-center gap-1 text-red-600 hover:text-red-800"
                            >
                              <Trash2 size={17} />
                              Cancel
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
      </div>
    </DashboardLayout>
  )
}

export default Recommendation
