
import React, { useEffect, useState } from 'react'
import { Search, Users } from 'lucide-react'
import { fetchAdminStudents } from '../../services/adminService'

const StudentManagement = () => {
  const [students, setStudents] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadStudents = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await fetchAdminStudents()
        setStudents(data)
      } catch (err) {
        console.error('Students loading error:', err)
        setError('Failed to load registered students.')
      } finally {
        setLoading(false)
      }
    }

    loadStudents()
  }, [])

  const filteredStudents = students.filter(student =>
    `${student.name || ''} ${student.rollNo || ''} ${student.email || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Student Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          View registered student information.
        </p>
      </div>

      <div className="rounded-xl border bg-white p-5">
        <div className="flex items-center gap-3">
          <Users className="text-blue-600" />
          <div>
            <p className="text-sm text-slate-500">Registered Students</p>
            <p className="text-2xl font-bold">{students.length}</p>
          </div>
        </div>
      </div>

      <div className="relative">
        <Search
          className="absolute left-3 top-3.5 text-slate-400"
          size={18}
        />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search student..."
          className="w-full rounded-lg border bg-white py-3 pl-10 pr-4 outline-none focus:border-indigo-500"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white">
        {loading ? (
          <p className="p-10 text-center text-slate-500">
            Loading students...
          </p>
        ) : error ? (
          <p className="p-10 text-center text-red-500">{error}</p>
        ) : filteredStudents.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-4">Student</th>
                <th className="p-4">Roll Number</th>
                <th className="p-4">Email</th>
                <th className="p-4">Department</th>
                <th className="p-4">Semester</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map(student => (
                <tr key={student.id} className="border-t">
                  <td className="p-4 font-semibold">
                    {student.name || 'N/A'}
                  </td>
                  <td className="p-4">{student.rollNo || 'N/A'}</td>
                  <td className="p-4">{student.email || 'N/A'}</td>
                  <td className="p-4">{student.department || 'N/A'}</td>
                  <td className="p-4">{student.semester || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="p-10 text-center text-slate-500">
            No student records found.
          </p>
        )}
      </div>
    </div>
  )
}

export default StudentManagement
