
import React, { useState, useEffect } from 'react'

import {
  BriefcaseBusiness,
  FileText,
  Clock,
  CheckCircle2,
  Download,
  Eye,
  RefreshCw
} from 'lucide-react'

import DashboardLayout from '../../layouts/DashboardLayout'
import StatCard from '../../components/StatCard'
import { fetchStudentOfferLetters } from '../../services/studentService'

const OfferLetter = () => {

  const [offers, setOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Load offers from database
  const loadOffers = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await fetchStudentOfferLetters()
      setOffers(data)

    } catch (err) {
      console.error('Offer Letter Error:', err)

      setError(
        err.response?.data?.message ||
        'Unable to load offer letters from database'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOffers()
  }, [])

  // Convert Base64 PDF into Blob
  const getPdfBlob = (fileData) => {
    const base64 = fileData.includes(',')
      ? fileData.split(',')[1]
      : fileData

    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)

    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }

    return new Blob([bytes], {
      type: 'application/pdf'
    })
  }

  // View PDF
  const handleView = (offer) => {
    try {
      if (!offer.fileData) {
        throw new Error('PDF document is not available')
      }

      const blob = getPdfBlob(offer.fileData)
      const url = URL.createObjectURL(blob)

      window.open(url, '_blank')

      setTimeout(() => URL.revokeObjectURL(url), 60000)

    } catch (err) {
      console.error(err)
      setError('Unable to open offer letter PDF')
    }
  }

  // Download PDF
  const handleDownload = (offer) => {
    try {
      if (!offer.fileData) {
        throw new Error('PDF document is not available')
      }

      const blob = getPdfBlob(offer.fileData)
      const url = URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = url
      link.download = offer.fileName || 'Offer-Letter.pdf'

      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      setTimeout(() => URL.revokeObjectURL(url), 1000)

    } catch (err) {
      console.error(err)
      setError('Unable to download offer letter PDF')
    }
  }

  const stats = [
    {
      title: 'Total Offers',
      value: offers.length,
      icon: FileText,
      color: 'bg-blue-100 text-blue-600',
      description: 'Offers received from companies'
    },
    {
      title: 'Pending Verification',
      value: offers.filter(
        offer => offer.status === 'Pending'
      ).length,
      icon: Clock,
      color: 'bg-orange-100 text-orange-600',
      description: 'Awaiting verification'
    },
    {
      title: 'Verified Offers',
      value: offers.filter(
        offer => offer.status === 'Verified'
      ).length,
      icon: CheckCircle2,
      color: 'bg-green-100 text-green-600',
      description: 'Successfully verified offers'
    }
  ]

  const statusStyles = {
    Pending: 'bg-orange-100 text-orange-700',
    Verified: 'bg-green-100 text-green-700',
    Rejected: 'bg-red-100 text-red-700'
  }

  return (
    <DashboardLayout>

      <div className="space-y-6">

        {/* Page Heading */}
        <div className="flex flex-wrap justify-between items-center gap-3">

          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              Offer Letter
            </h1>

            <p className="text-gray-500 mt-2">
              View and manage internship offer letters received from companies
            </p>
          </div>

          <button
            onClick={loadOffers}
            disabled={loading}
            className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white px-4 py-2 rounded-lg"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

          {stats.map(stat => (
            <StatCard
              key={stat.title}
              {...stat}
            />
          ))}

        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
            {error}
          </div>
        )}

        {/* Offer Letters */}
        <div className="bg-white rounded-xl p-6 shadow-sm">

          <div className="flex items-center gap-3 mb-6">

            <div className="bg-blue-100 text-blue-700 p-3 rounded-lg">
              <BriefcaseBusiness size={25} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Received Offer Letters
              </h2>

              <p className="text-sm text-gray-500">
                Offer letters submitted by registered companies
              </p>
            </div>

          </div>

          {loading ? (

            <div className="text-center py-12 text-gray-500">
              Loading offer letters from database...
            </div>

          ) : offers.length === 0 ? (

            <div className="text-center py-12">

              <FileText
                size={45}
                className="mx-auto text-gray-300"
              />

              <p className="text-gray-600 font-medium mt-4">
                No offer letters received yet
              </p>

              <p className="text-gray-400 text-sm mt-2">
                Your company-submitted offer letters will appear here.
              </p>

            </div>

          ) : (

            <div className="space-y-5">

              {offers.map(offer => (

                <div
                  key={offer.id}
                  className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition"
                >

                  {/* Company and Status */}
                  <div className="flex flex-wrap justify-between items-start gap-3">

                    <div>
                      <h3 className="text-lg font-bold text-slate-800">
                        {offer.company}
                      </h3>

                      <p className="text-blue-700 font-medium mt-1">
                        {offer.position}
                      </p>
                    </div>

                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      statusStyles[offer.status] ||
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {offer.status}
                    </span>

                  </div>

                  {/* Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-5 text-sm">

                    <div>
                      <p className="text-gray-400">Supervisor</p>
                      <p className="font-medium text-gray-700">
                        {offer.supervisor || 'Not provided'}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-400">Supervisor Email</p>
                      <p className="font-medium text-gray-700">
                        {offer.supervisorEmail || 'Not provided'}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-400">Internship Type</p>
                      <p className="font-medium text-gray-700">
                        {offer.internshipType || 'Not specified'}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-400">Start Date</p>
                      <p className="font-medium text-gray-700">
                        {offer.startDate
                          ? new Date(offer.startDate).toLocaleDateString()
                          : 'Not provided'}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-400">End Date</p>
                      <p className="font-medium text-gray-700">
                        {offer.endDate
                          ? new Date(offer.endDate).toLocaleDateString()
                          : 'Not provided'}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-400">Stipend</p>
                      <p className="font-medium text-gray-700">
                        {Number(offer.stipend || 0).toLocaleString()}
                      </p>
                    </div>

                    <div className="md:col-span-2 lg:col-span-3">
                      <p className="text-gray-400">Company Address</p>
                      <p className="font-medium text-gray-700">
                        {offer.address || 'Not provided'}
                      </p>
                    </div>

                  </div>

                  {/* PDF Document */}
                  <div className="mt-5 p-4 bg-slate-50 rounded-lg flex flex-wrap items-center justify-between gap-3">

                    <div className="flex items-center gap-3">

                      <FileText
                        size={25}
                        className="text-blue-600"
                      />

                      <div>
                        <p className="font-semibold text-gray-700">
                          {offer.fileName || 'Offer Letter PDF'}
                        </p>

                        <p className="text-xs text-gray-400">
                          PDF Document
                        </p>
                      </div>

                    </div>

                    <div className="flex gap-2">

                      <button
                        onClick={() => handleView(offer)}
                        className="flex items-center gap-2 bg-blue-100 text-blue-700 hover:bg-blue-200 px-4 py-2 rounded-lg text-sm font-medium"
                      >
                        <Eye size={17} />
                        View
                      </button>

                      <button
                        onClick={() => handleDownload(offer)}
                        className="flex items-center gap-2 bg-blue-700 text-white hover:bg-blue-800 px-4 py-2 rounded-lg text-sm font-medium"
                      >
                        <Download size={17} />
                        Download
                      </button>

                    </div>

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>

      </div>

    </DashboardLayout>
  )
}

export default OfferLetter
