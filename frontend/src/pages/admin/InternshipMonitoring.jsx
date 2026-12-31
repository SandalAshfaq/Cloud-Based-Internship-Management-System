
import React, { useEffect, useState } from 'react'
import {
  Briefcase,
  CalendarDays,
  User,
  Clock
} from 'lucide-react'

import { fetchAdminMonitoring } from '../../services/adminService'

const InternshipMonitoring = () => {
  const [offers, setOffers] = useState([])
  const [attendance, setAttendance] = useState([])
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await fetchAdminMonitoring()

        setOffers(data.offers)
        setAttendance(data.attendance)
        setReports(data.reports)
      } catch (err) {
        console.error('Monitoring loading error:', err)
        setError('Failed to load internship monitoring data.')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  const totalHours = attendance.reduce(
    (sum, record) => sum + Number(record.workingHours || 0),
    0
  )

  const stats = [
    {
      label: 'Internship Offers',
      value: offers.length,
      icon: Briefcase
    },
    {
      label: 'Attendance Records',
      value: attendance.length,
      icon: CalendarDays
    },
    {
      label: 'Weekly Reports',
      value: reports.length,
      icon: User
    },
    {
      label: 'Working Hours',
      value: `${totalHours.toFixed(1)} hrs`,
      icon: Clock
    }
  ]

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Internship Monitoring
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor internship offers, attendance and weekly reports.
        </p>
      </div>

      {loading ? (
        <p className="py-10 text-center text-slate-500">
          Loading monitoring data...
        </p>
      ) : error ? (
        <p className="rounded-xl border bg-white p-8 text-center text-red-500">
          {error}
        </p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(item => {
              const Icon = item.icon

              return (
                <div
                  key={item.label}
                  className="rounded-xl border bg-white p-5"
                >
                  <div className="flex justify-between">
                    <p className="text-sm text-slate-500">{item.label}</p>
                    <Icon className="text-indigo-600" />
                  </div>

                  <p className="mt-3 text-2xl font-bold text-slate-800">
                    {item.value}
                  </p>
                </div>
              )
            })}
          </div>

          <div className="overflow-x-auto rounded-xl border bg-white">
            <h2 className="p-5 text-lg font-bold text-slate-800">
              Internship Records
            </h2>

            {offers.length === 0 ? (
              <p className="p-8 text-center text-slate-500">
                No internship offers available.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="p-4">Student</th>
                    <th className="p-4">Company</th>
                    <th className="p-4">Position</th>
                    <th className="p-4">Start Date</th>
                    <th className="p-4">End Date</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {offers.map(offer => (
                    <tr key={offer.id}>
                      <td className="p-4 font-medium">
                        {offer.studentName || 'Student'}
                      </td>
                      <td className="p-4">
                        {offer.companyName || 'N/A'}
                      </td>
                      <td className="p-4">
                        {offer.position || 'N/A'}
                      </td>
                      <td className="p-4">
                        {offer.startDate
                          ? String(offer.startDate).slice(0, 10)
                          : 'N/A'}
                      </td>
                      <td className="p-4">
                        {offer.endDate
                          ? String(offer.endDate).slice(0, 10)
                          : 'N/A'}
                      </td>
                      <td className="p-4">{offer.status || 'Pending'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="overflow-x-auto rounded-xl border bg-white">
            <h2 className="p-5 text-lg font-bold text-slate-800">
              Attendance Records
            </h2>

            {attendance.length === 0 ? (
              <p className="p-8 text-center text-slate-500">
                No attendance records available.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="p-4">Student</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Check In</th>
                    <th className="p-4">Check Out</th>
                    <th className="p-4">Hours</th>
                    <th className="p-4">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {attendance.map(record => (
                    <tr key={record.id}>
                      <td className="p-4">{record.studentName || 'N/A'}</td>
                      <td className="p-4">
                        {record.attendanceDate
                          ? String(record.attendanceDate).slice(0, 10)
                          : 'N/A'}
                      </td>
                      <td className="p-4">
                        {record.checkIn
                          ? new Date(record.checkIn).toLocaleTimeString()
                          : 'N/A'}
                      </td>
                      <td className="p-4">
                        {record.checkOut
                          ? new Date(record.checkOut).toLocaleTimeString()
                          : 'N/A'}
                      </td>
                      <td className="p-4">
                        {Number(record.workingHours || 0).toFixed(1)} hrs
                      </td>
                      <td className="p-4">
                        {record.verificationStatus || 'Pending'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="overflow-x-auto rounded-xl border bg-white">
            <h2 className="p-5 text-lg font-bold text-slate-800">
              Weekly Reports
            </h2>

            {reports.length === 0 ? (
              <p className="p-8 text-center text-slate-500">
                No weekly reports available.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="p-4">Student</th>
                    <th className="p-4">Week</th>
                    <th className="p-4">Hours</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {reports.map(report => (
                    <tr key={report.id}>
                      <td className="p-4">{report.studentName || 'N/A'}</td>
                      <td className="p-4">{report.week}</td>
                      <td className="p-4">{report.hours} hrs</td>
                      <td className="p-4">{report.status}</td>
                      <td className="p-4">
                        {report.submittedAt
                          ? new Date(report.submittedAt).toLocaleDateString()
                          : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default InternshipMonitoring