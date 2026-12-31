
import React, { useEffect, useState } from 'react'
import {
  Users,
  UserRound,
  Mail,
  Phone,
  GraduationCap,
  Building2,
  ClipboardList,
  CalendarCheck,
  FileText,
  Search,
  RefreshCw
} from 'lucide-react'

import TeacherLayout from '../../layouts/TeacherLayout'
import StatCard from '../../components/StatCard'
import { fetchTeacherStudents } from '../../services/teacherService'

const StudentManagement = () => {
  const [students, setStudents] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadStudents = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await fetchTeacherStudents()
      setStudents(data)
    } catch (err) {
      console.error('STUDENT MANAGEMENT ERROR:', err)
      setError(
        err.response?.data?.message ||
        'Unable to load students. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStudents()
  }, [])

  const filteredStudents = students.filter(student => {
    const query = search.toLowerCase()

    return [
      student.name,
      student.email,
      student.rollNo,
      student.department,
      student.semester
    ].some(value =>
      String(value || '').toLowerCase().includes(query)
    )
  })

  const totalStudents = students.length

  const totalReports = students.reduce(
    (sum, student) => sum + Number(student.totalReports || 0),
    0
  )

  const totalPresentDays = students.reduce(
    (sum, student) => sum + Number(student.presentDays || 0),
    0
  )

  const totalVerifiedOffers = students.reduce(
    (sum, student) => sum + Number(student.verifiedOffers || 0),
    0
  )

  return (
    <TeacherLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Student Management
            </h1>
            <p className="text-slate-500 mt-1">
              View and monitor all registered students.
            </p>
          </div>

          <button
            onClick={loadStudents}
            disabled={loading}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            title="Registered Students"
            value={totalStudents}
            icon={Users}
            color="blue"
          />

          <StatCard
            title="Weekly Reports"
            value={totalReports}
            icon={FileText}
            color="purple"
          />

          <StatCard
            title="Present Days"
            value={totalPresentDays}
            icon={CalendarCheck}
            color="green"
          />

          <StatCard
            title="Verified Offers"
            value={totalVerifiedOffers}
            icon={ClipboardList}
            color="orange"
          />
        </div>

        {/* Search */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={19}
            />

            <input
              type="text"
              placeholder="Search by name, email, roll number or department..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="bg-white rounded-xl p-10 text-center text-slate-500">
            Loading students...
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="bg-white rounded-xl p-10 text-center">
            <Users size={40} className="mx-auto text-slate-300 mb-3" />

            <h3 className="font-semibold text-slate-700">
              No students found
            </h3>

            <p className="text-sm text-slate-500 mt-1">
              {search
                ? 'Try another search term.'
                : 'No students are registered yet.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredStudents.map(student => (
              <div
                key={student.studentId}
                className="bg-white rounded-xl border border-slate-200 shadow-sm p-5"
              >

                {/* Student Info */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                    <UserRound size={25} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-lg text-slate-800">
                      {student.name}
                    </h3>

                    <p className="text-sm text-slate-500 break-all">
                      {student.email}
                    </p>

                    <span className="inline-block mt-2 text-xs font-medium bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                      Student
                    </span>
                  </div>
                </div>

                {/* Academic Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">

                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <GraduationCap size={17} className="text-blue-500 shrink-0" />
                    <span>
                      Roll No: {student.rollNo || 'Not provided'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Building2 size={17} className="text-blue-500 shrink-0" />
                    <span>
                      {student.department || 'Department not provided'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Phone size={17} className="text-blue-500 shrink-0" />
                    <span>
                      {student.phone || 'Phone not provided'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Mail size={17} className="text-blue-500 shrink-0" />
                    <span>
                      Semester: {student.semester || 'Not provided'}
                    </span>
                  </div>

                </div>

                {/* Address */}
                {student.address && (
                  <div className="mt-4 text-sm text-slate-500">
                    <strong>Address:</strong> {student.address}
                  </div>
                )}

                {/* Skills */}
                {student.skills && (
                  <div className="mt-3 text-sm text-slate-500">
                    <strong>Skills:</strong> {student.skills}
                  </div>
                )}

                {/* Progress */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-slate-100">

                  <div>
                    <p className="text-xs text-slate-500">Reports</p>
                    <p className="text-lg font-bold text-slate-800">
                      {student.totalReports || 0}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Approved</p>
                    <p className="text-lg font-bold text-green-600">
                      {student.approvedReports || 0}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Present Days</p>
                    <p className="text-lg font-bold text-blue-600">
                      {student.presentDays || 0}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Offers</p>
                    <p className="text-lg font-bold text-purple-600">
                      {student.verifiedOffers || 0}
                    </p>
                  </div>

                </div>

                {/* Recommendations */}
                <div className="mt-4 text-sm text-slate-500">
                  Total Recommendation Requests:{' '}
                  <strong className="text-slate-800">
                    {student.totalRecommendations || 0}
                  </strong>
                </div>

                {/* CV */}
                {student.cvFile && (
                  <div className="mt-3 text-xs text-green-700">
                    <FileText size={14} className="inline mr-1" />
                    CV uploaded: {student.cvFile}
                  </div>
                )}

              </div>
            ))}
          </div>
        )}

      </div>
    </TeacherLayout>
  )
}

export default StudentManagement
