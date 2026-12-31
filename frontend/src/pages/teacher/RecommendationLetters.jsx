
import React, { useState } from 'react'

import {
  FileCheck,
  Download,
  UserRound,
  Building2,
  CalendarDays,
  CheckCircle2,
  FileText
} from 'lucide-react'

import TeacherLayout from '../../layouts/TeacherLayout'
import StatCard from '../../components/StatCard'

import {
  getStudentProfile,
  getRecommendations
} from '../../services/studentService'

import {
  generateRecommendationLetter
} from '../../services/letterService'

const RecommendationLetters = () => {

  const [profile] = useState(getStudentProfile)

  const [requests] = useState(getRecommendations)

  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const approvedRequests = requests.filter(
    (item) => item.status === 'Approved'
  )

  const filteredRequests = approvedRequests.filter(
    (item) => {

      const query = search.toLowerCase()

      return [
        profile.name,
        profile.rollNo,
        item.company,
        item.position
      ].some((value) =>
        String(value || '')
          .toLowerCase()
          .includes(query)
      )
    }
  )

  const handleDownload = (request) => {

    setError('')
    setMessage('')

    try {

      generateRecommendationLetter(
        request,
        profile
      )

      setMessage(
        'Recommendation letter generated. PDF download initiated.'
      )

    } catch (err) {

      setError(err.message)

    }
  }

  const stats = [

    {
      title: 'Approved Requests',
      value: approvedRequests.length,
      icon: CheckCircle2,
      color: 'bg-green-100 text-green-600',
      description: 'Eligible for letter generation'
    },

    {
      title: 'Available Letters',
      value: profile.name && profile.rollNo
        ? approvedRequests.length
        : 0,
      icon: FileCheck,
      color: 'bg-blue-100 text-blue-600',
      description: 'Ready to generate PDF'
    }

  ]

  return (

    <TeacherLayout>

      <div className="space-y-6">

        {/* Heading */}
        <div>

          <h1 className="text-3xl font-bold text-slate-800">
            Recommendation Letters
          </h1>

          <p className="text-gray-500 mt-2">
            Generate and download approved recommendation letters
          </p>

        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {stats.map((stat) => (

            <StatCard
              key={stat.title}
              {...stat}
            />

          ))}

        </div>

        {/* Search */}
        <div className="bg-white rounded-xl p-5 shadow-sm">

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student, roll number or company..."
            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
          />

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

        {/* Available Letters */}
        {filteredRequests.length === 0 ? (

          <div className="bg-white rounded-xl p-12 text-center">

            <FileText
              size={45}
              className="mx-auto text-gray-300"
            />

            <p className="text-gray-500 mt-4">
              No approved recommendation letters found
            </p>

          </div>

        ) : (

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

            {filteredRequests.map((request) => (

              <div
                key={request.id}
                className="bg-white rounded-xl p-6 shadow-sm space-y-5"
              >

                <div className="flex items-center gap-4">

                  <div className="bg-green-100 text-green-700 p-4 rounded-xl">

                    <FileCheck size={30} />

                  </div>

                  <div className="flex-1">

                    <h2 className="text-lg font-bold text-slate-800">
                      Recommendation Letter
                    </h2>

                    <p className="text-sm text-gray-500">
                      Internship recommendation
                    </p>

                  </div>

                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                    Approved
                  </span>

                </div>

                {/* Student Details */}
                <div className="bg-slate-50 rounded-lg p-4 space-y-4">

                  <div className="flex items-center gap-3">

                    <UserRound
                      size={21}
                      className="text-blue-600"
                    />

                    <div>

                      <p className="font-semibold text-slate-800">
                        {profile.name || 'Student'}
                      </p>

                      <p className="text-sm text-gray-500">
                        {profile.rollNo}
                      </p>

                    </div>

                  </div>

                  <div className="flex items-center gap-3">

                    <Building2
                      size={21}
                      className="text-blue-600"
                    />

                    <div>

                      <p className="font-semibold text-slate-800">
                        {request.company}
                      </p>

                      <p className="text-sm text-gray-500">
                        {request.position}
                      </p>

                    </div>

                  </div>

                  <div className="flex items-center gap-3">

                    <CalendarDays
                      size={21}
                      className="text-blue-600"
                    />

                    <div>

                      <p className="text-sm text-gray-500">
                        Internship Duration
                      </p>

                      <p className="font-medium text-sm">
                        {request.startDate} to {request.endDate}
                      </p>

                    </div>

                  </div>

                </div>

                {/* Feedback */}
                <div>

                  <p className="text-sm font-semibold text-gray-700 mb-2">
                    Teacher Feedback
                  </p>

                  <p className="text-sm text-gray-500">
                    {request.feedback || 'No additional feedback'}
                  </p>

                </div>

                {/* Download Button */}
                <button
                  onClick={() => handleDownload(request)}
                  className="w-full bg-blue-700 hover:bg-blue-800 text-white py-3 rounded-lg flex items-center justify-center gap-2 font-semibold cursor-pointer"
                >

                  <Download size={21} />

                  Generate & Download PDF

                </button>

              </div>

            ))}

          </div>

        )}

      </div>

    </TeacherLayout>

  )
}

export default RecommendationLetters
