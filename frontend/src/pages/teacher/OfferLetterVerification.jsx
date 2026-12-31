
import React, { useEffect, useState } from 'react'

import {
  FileCheck,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Building2,
  User,
  CalendarDays,
  Download,
  Eye
} from 'lucide-react'

import TeacherLayout from '../../layouts/TeacherLayout'

import {
  fetchTeacherOfferLetters,
  updateOfferLetterStatus
} from '../../services/teacherService'

const OfferLetterVerification = () => {
  const [offers, setOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [filter, setFilter] = useState('All')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadOffers = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await fetchTeacherOfferLetters()
      setOffers(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load offer letters.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOffers()
  }, [])

  const handleStatusUpdate = async (id, status) => {
    try {
      setUpdatingId(id)
      setMessage('')
      setError('')

      const response = await updateOfferLetterStatus(id, status)

      setMessage(
        response.message ||
        `Offer letter ${status.toLowerCase()} successfully.`
      )

      await loadOffers()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update offer letter status.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const pendingCount = offers.filter(
    item => item.status === 'Pending'
  ).length

  const verifiedCount = offers.filter(
    item => item.status === 'Verified'
  ).length

  const rejectedCount = offers.filter(
    item => item.status === 'Rejected'
  ).length

  const filteredOffers = offers.filter(item => {
    if (filter === 'All') return true
    return item.status === filter
  })

  const formatDate = value => {
    if (!value) return 'N/A'

    return new Date(value).toLocaleDateString()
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

  const openPDF = offer => {
    if (!offer.fileData) {
      setError('Offer letter PDF is not available.')
      return
    }

    try {
      const byteCharacters = atob(offer.fileData)
      const byteNumbers = new Array(byteCharacters.length)

      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i)
      }

      const byteArray = new Uint8Array(byteNumbers)

      const blob = new Blob([byteArray], {
        type: 'application/pdf'
      })

      const url = URL.createObjectURL(blob)
      window.open(url, '_blank', 'noopener,noreferrer')

      setTimeout(() => URL.revokeObjectURL(url), 60000)
    } catch (err) {
      setError('Unable to open offer letter PDF.')
    }
  }

  const downloadPDF = offer => {
    if (!offer.fileData) {
      setError('Offer letter PDF is not available.')
      return
    }

    try {
      const byteCharacters = atob(offer.fileData)
      const byteNumbers = new Array(byteCharacters.length)

      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i)
      }

      const byteArray = new Uint8Array(byteNumbers)

      const blob = new Blob([byteArray], {
        type: 'application/pdf'
      })

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = offer.fileName || 'Offer-Letter.pdf'

      document.body.appendChild(link)
      link.click()
      link.remove()

      URL.revokeObjectURL(url)
    } catch (err) {
      setError('Unable to download offer letter PDF.')
    }
  }

  return (
    <TeacherLayout>
      <div className="w-full space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Offer Letter Verification
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Review and verify internship offer letters submitted by students.
            </p>
          </div>

          <button
            onClick={loadOffers}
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
              <p className="text-sm text-slate-500">Total Offers</p>
              <FileCheck className="text-indigo-600" size={22} />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-slate-800">
              {offers.length}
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

        {/* Offer Letters */}
        {loading ? (

          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <RefreshCw
              className="mx-auto animate-spin text-indigo-600"
              size={28}
            />

            <p className="mt-3 text-sm text-slate-500">
              Loading offer letters...
            </p>
          </div>

        ) : filteredOffers.length === 0 ? (

          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <FileCheck
              className="mx-auto text-slate-400"
              size={40}
            />

            <h3 className="mt-4 font-semibold text-slate-800">
              No offer letters found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Student-submitted offer letters will appear here.
            </p>
          </div>

        ) : (

          <div className="space-y-4">

            {filteredOffers.map(offer => (

              <div
                key={offer.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >

                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">

                  <div className="flex-1 space-y-3">

                    <div>
                      <h3 className="text-lg font-semibold text-slate-800">
                        {offer.position || 'Internship Position'}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {offer.internshipType || 'Internship'}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                      <div className="flex items-start gap-2 text-sm text-slate-600">
                        <User size={17} className="mt-0.5 text-indigo-600" />
                        <div>
                          <p className="font-medium text-slate-700">
                            {offer.studentName || 'Student'}
                          </p>
                          <p className="text-xs text-slate-500">
                            {offer.studentEmail || 'No email'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2 text-sm text-slate-600">
                        <Building2 size={17} className="mt-0.5 text-indigo-600" />
                        <div>
                          <p className="font-medium text-slate-700">
                            {offer.companyName || 'Company'}
                          </p>
                          <p className="text-xs text-slate-500">
                            {offer.companyAddress || 'Address not provided'}
                          </p>
                        </div>
                      </div>

                    </div>

                    <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">

                      <span className="flex items-center gap-2">
                        <CalendarDays size={16} />
                        Start: {formatDate(offer.startDate)}
                      </span>

                      <span className="flex items-center gap-2">
                        <CalendarDays size={16} />
                        End: {formatDate(offer.endDate)}
                      </span>

                    </div>

                    <div className="flex flex-wrap gap-3 text-sm text-slate-600">
                      <span>
                        Supervisor: {offer.supervisor || 'N/A'}
                      </span>

                      <span>
                        Stipend: {offer.stipend ?? 'N/A'}
                      </span>
                    </div>

                    {/* PDF Actions */}
                    {offer.fileData && (
                      <div className="flex flex-wrap gap-2 pt-2">

                        <button
                          onClick={() => openPDF(offer)}
                          className="flex items-center gap-2 rounded-lg border border-indigo-200 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
                        >
                          <Eye size={16} />
                          View PDF
                        </button>

                        <button
                          onClick={() => downloadPDF(offer)}
                          className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Download size={16} />
                          Download
                        </button>

                      </div>
                    )}

                  </div>

                  <div className="flex flex-col items-start gap-3 lg:items-end">

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(offer.status)}`}
                    >
                      {offer.status || 'Pending'}
                    </span>

                    {offer.status === 'Pending' && (
                      <div className="flex gap-2">

                        <button
                          onClick={() => handleStatusUpdate(offer.id, 'Verified')}
                          disabled={updatingId === offer.id}
                          className="flex items-center gap-1 rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          <CheckCircle2 size={16} />
                          Verify
                        </button>

                        <button
                          onClick={() => handleStatusUpdate(offer.id, 'Rejected')}
                          disabled={updatingId === offer.id}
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

export default OfferLetterVerification
