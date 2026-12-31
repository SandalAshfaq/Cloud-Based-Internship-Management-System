
import React, { useState, useEffect } from 'react'
import {
  FileText,
  CheckCircle2,
  XCircle,
  Clock
} from 'lucide-react'

import TeacherLayout from '../../layouts/TeacherLayout'
import StatCard from '../../components/StatCard'

import {
  fetchTeacherRecommendations,
  updateRecommendationStatus
} from '../../services/teacherService'

const RecommendationRequests = () => {
  const [requests, setRequests] = useState([])
  const [filter, setFilter] = useState('All')
  const [feedback, setFeedback] = useState({})
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(null)

  const loadRequests = async () => {
    try {
      setLoading(true)
      const data = await fetchTeacherRecommendations()
      setRequests(data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load requests')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [])

  const handleReview = async (id, status) => {
    setMessage('')
    setError('')

    const comment = feedback[id]?.trim() || ''

    if (status === 'Rejected' && !comment) {
      setError('Please provide a reason for rejection')
      return
    }

    if (!window.confirm(`Are you sure you want to ${status} this request?`)) {
      return
    }

    try {
      setProcessing(id)

      await updateRecommendationStatus(id, status, comment)

      setRequests(prev =>
        prev.map(item =>
          item.id === id
            ? { ...item, status, feedback: comment }
            : item
        )
      )

      setMessage(`Request ${status.toLowerCase()} successfully`)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update request')
    } finally {
      setProcessing(null)
    }
  }

  const filteredRequests = requests.filter(
    item => filter === 'All' || item.status === filter
  )

  const stats = [
    {
      title: 'Pending Requests',
      value: requests.filter(item => item.status === 'Pending').length,
      icon: Clock,
      color: 'bg-orange-100 text-orange-600',
      description: 'Awaiting review'
    },
    {
      title: 'Approved Requests',
      value: requests.filter(item => item.status === 'Approved').length,
      icon: CheckCircle2,
      color: 'bg-green-100 text-green-600',
      description: 'Approved recommendations'
    },
    {
      title: 'Rejected Requests',
      value: requests.filter(item => item.status === 'Rejected').length,
      icon: XCircle,
      color: 'bg-red-100 text-red-600',
      description: 'Rejected recommendations'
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

        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Recommendation Requests
          </h1>
          <p className="text-gray-500 mt-2">
            Review and manage student recommendation requests
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {stats.map(stat => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm flex flex-wrap gap-3">
          {['All', 'Pending', 'Approved', 'Rejected'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-5 py-2 rounded-lg font-medium ${
                filter === status
                  ? 'bg-blue-700 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {message && (
          <div className="bg-green-50 text-green-700 p-4 rounded-lg">
            {message}
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-xl p-10 text-center">
            Loading recommendation requests...
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <FileText size={45} className="mx-auto text-gray-300" />
            <p className="text-gray-500 mt-4">
              No recommendation requests found
            </p>
          </div>
        ) : (
          filteredRequests.map(request => (
            <div
              key={request.id}
              className="bg-white rounded-xl p-6 shadow-sm space-y-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-100 text-blue-700 p-3 rounded-lg">
                    <FileText size={25} />
                  </div>
                  <div>
                    <h2 className="font-bold text-xl text-slate-800">
                      {request.studentName || 'Student'}
                    </h2>
                    <p className="text-sm text-gray-500">
                      {request.studentEmail}
                    </p>
                  </div>
                </div>

                <span className={`px-4 py-2 rounded-full text-xs font-semibold ${statusStyles[request.status] || ''}`}>
                  {request.status}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 rounded-lg p-5">
                {[
                  ['Company', request.company || request.company_name],
                  ['Position', request.position],
                  ['Requested Teacher', request.teacherName || 'Teacher'],
                  ['Submitted Date', request.submittedAt ? new Date(request.submittedAt).toLocaleDateString() : 'Unavailable'],
                  ['Start Date', request.startDate ? new Date(request.startDate).toLocaleDateString() : 'Unavailable'],
                  ['End Date', request.endDate ? new Date(request.endDate).toLocaleDateString() : 'Unavailable']
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-sm text-gray-500">{label}</p>
                    <p className="font-semibold text-slate-800 mt-1">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="font-semibold text-slate-800 mb-2">
                  Purpose of Recommendation
                </h3>
                <p className="bg-slate-50 rounded-lg p-4 text-gray-600 whitespace-pre-wrap wrap-break-word">
                  {request.purpose}
                </p>
              </div>

              {request.status === 'Pending' ? (
                <>
                  <div>
                    <label className="block font-semibold text-slate-800 mb-2">
                      Teacher Feedback
                    </label>
                    <textarea
                      value={feedback[request.id] || ''}
                      onChange={e =>
                        setFeedback(prev => ({
                          ...prev,
                          [request.id]: e.target.value
                        }))
                      }
                      rows={3}
                      placeholder="Enter feedback. Required for rejection."
                      className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      disabled={processing === request.id}
                      onClick={() => handleReview(request.id, 'Approved')}
                      className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-semibold"
                    >
                      <CheckCircle2 size={20} />
                      Approve Request
                    </button>

                    <button
                      disabled={processing === request.id}
                      onClick={() => handleReview(request.id, 'Rejected')}
                      className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-semibold"
                    >
                      <XCircle size={20} />
                      Reject Request
                    </button>
                  </div>
                </>
              ) : (
                <div className="bg-slate-50 rounded-lg p-4">
                  <h3 className="font-semibold text-slate-800 mb-2">
                    Teacher Feedback
                  </h3>
                  <p className="text-gray-600">
                    {request.feedback || 'No additional feedback'}
                  </p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </TeacherLayout>
  )
}

export default RecommendationRequests