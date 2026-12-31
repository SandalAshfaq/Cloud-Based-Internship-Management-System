
import React, { useEffect, useState } from 'react'
import {
  FileText,
  Download,
  Eye,
  Search,
  GraduationCap,
  CalendarDays,
  LoaderCircle
} from 'lucide-react'

import { fetchCompanyRecommendationLetters } from '../../services/companyService'

const RecommendationLetterStorage = () => {
  const [letters, setLetters] = useState([])
  const [search, setSearch] = useState('')
  const [selectedLetter, setSelectedLetter] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Load letters from MySQL database
  const loadLetters = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await fetchCompanyRecommendationLetters()
      setLetters(data)

    } catch (err) {
      console.error('Recommendation letters error:', err)

      setError(
        err.response?.data?.message ||
        'Unable to load recommendation letters.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLetters()
  }, [])

  // Search letters
  const filteredLetters = letters.filter((letter) => {
    const studentName = letter.studentName || ''
    const rollNo = letter.rollNo || ''
    const companyName = letter.companyName || ''

    return (
      studentName.toLowerCase().includes(search.toLowerCase()) ||
      rollNo.toLowerCase().includes(search.toLowerCase()) ||
      companyName.toLowerCase().includes(search.toLowerCase())
    )
  })

  // Download PDF
  const handleDownload = (letter) => {
    if (!letter.fileData) {
      alert('The original PDF file is not available.')
      return
    }

    const link = document.createElement('a')
    link.href = letter.fileData
    link.download = letter.fileName || 'Recommendation_Letter.pdf'

    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
            <GraduationCap size={26} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              University Recommendation Letters
            </h1>

            <p className="text-sm text-slate-500">
              View and manage recommendation letters submitted by students.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-blue-50 px-4 py-3">
          <p className="text-xs text-blue-600">
            Total Letters Received
          </p>

          <p className="text-2xl font-bold text-blue-800">
            {letters.length}
          </p>
        </div>

      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="relative">

          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, roll number or company..."
            className="w-full rounded-xl border border-slate-300 py-3 pl-11 pr-4 outline-none focus:border-blue-500"
          />

        </div>
      </div>

      {/* Loading */}
      {loading ? (

        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <LoaderCircle
            size={32}
            className="mx-auto mb-3 animate-spin text-blue-600"
          />

          <p className="text-sm text-slate-500">
            Loading recommendation letters from database...
          </p>
        </div>

      ) : error ? (

        <div className="rounded-2xl border border-red-200 bg-white px-6 py-16 text-center shadow-sm">

          <p className="mb-4 text-sm text-red-600">
            {error}
          </p>

          <button
            onClick={loadLetters}
            className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
          >
            Try Again
          </button>

        </div>

      ) : filteredLetters.length === 0 ? (

        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">

          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <FileText size={30} />
          </div>

          <h3 className="text-lg font-semibold text-slate-800">
            No Recommendation Letters Found
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            University-generated recommendation letters will appear here
            after students submit them to the company.
          </p>

        </div>

      ) : (

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="overflow-x-auto">
            <table className="w-full text-left">

              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">Registration No.</th>
                  <th className="px-6 py-4">Company</th>
                  <th className="px-6 py-4">Submitted Date</th>
                  <th className="px-6 py-4">Document</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {filteredLetters.map((letter) => (

                  <tr key={letter.id} className="hover:bg-slate-50">

                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">
                        {letter.studentName || 'Student'}
                      </p>

                      <p className="text-xs text-slate-500">
                        {letter.studentEmail || 'No email'}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {letter.rollNo || 'N/A'}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {letter.companyName || 'N/A'}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      <span className="flex items-center gap-2">
                        <CalendarDays size={15} />

                        {letter.submittedAt
                          ? new Date(letter.submittedAt).toLocaleDateString()
                          : 'N/A'}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="flex items-center gap-2 text-sm text-blue-700">
                        <FileText size={17} />
                        {letter.fileName || 'PDF Document'}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">

                        <button
                          onClick={() => setSelectedLetter(letter)}
                          title="View details"
                          className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          onClick={() => handleDownload(letter)}
                          title="Download PDF"
                          className="rounded-lg bg-green-50 p-2 text-green-600 hover:bg-green-100"
                        >
                          <Download size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>
          </div>

        </div>

      )}

      {/* Details Modal */}
      {selectedLetter && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">

              <h2 className="text-lg font-bold text-slate-800">
                Recommendation Letter Details
              </h2>

              <button
                onClick={() => setSelectedLetter(null)}
                className="rounded-lg px-3 py-1 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>

            </div>

            <div className="space-y-3 text-sm">

              <Detail
                label="Student Name"
                value={selectedLetter.studentName}
              />

              <Detail
                label="Registration Number"
                value={selectedLetter.rollNo}
              />

              <Detail
                label="Student Email"
                value={selectedLetter.studentEmail}
              />

              <Detail
                label="Company"
                value={selectedLetter.companyName}
              />

              <Detail
                label="File Name"
                value={selectedLetter.fileName}
              />

              <Detail
                label="Submitted Date"
                value={
                  selectedLetter.submittedAt
                    ? new Date(selectedLetter.submittedAt).toLocaleString()
                    : 'N/A'
                }
              />

            </div>

            <button
              onClick={() => handleDownload(selectedLetter)}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700"
            >
              <Download size={18} />
              Download Recommendation Letter
            </button>

          </div>

        </div>

      )}

    </div>
  )
}

const Detail = ({ label, value }) => (
  <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">

    <span className="text-slate-500">
      {label}
    </span>

    <span className="text-right font-medium text-slate-800">
      {value || 'N/A'}
    </span>

  </div>
)

export default RecommendationLetterStorage
