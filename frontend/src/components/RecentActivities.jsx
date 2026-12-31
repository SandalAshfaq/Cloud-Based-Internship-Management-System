
import React from 'react'
import {
  FileText,
  CalendarCheck,
  CalendarDays,
  ClipboardList,
  BriefcaseBusiness,
  Activity
} from 'lucide-react'

const RecentActivities = ({ data }) => {

  const activities = [

    ...data.reports.map((item) => ({
      id: `report-${item.id}`,
      title: `Week ${item.week} Report Submitted`,
      description: `${item.hours} working hours reported`,
      date: item.submittedAt,
      status: item.status,
      icon: ClipboardList,
      color: 'bg-blue-100 text-blue-600'
    })),

    ...data.leaves.map((item) => ({
      id: `leave-${item.id}`,
      title: item.leaveType,
      description: `${item.days} day(s) requested`,
      date: item.submittedAt,
      status: item.status,
      icon: CalendarDays,
      color: 'bg-orange-100 text-orange-600'
    })),

    ...data.recommendations.map((item) => ({
      id: `recommendation-${item.id}`,
      title: 'Recommendation Requested',
      description: item.company,
      date: item.submittedAt,
      status: item.status,
      icon: FileText,
      color: 'bg-purple-100 text-purple-600'
    })),

    ...data.offers.map((item) => ({
      id: `offer-${item.id}`,
      title: 'Offer Letter Submitted',
      description: item.company,
      date: item.submittedAt,
      status: item.status,
      icon: BriefcaseBusiness,
      color: 'bg-indigo-100 text-indigo-600'
    })),

    ...data.attendance.map((item) => ({
      id: `attendance-${item.id}`,
      title: 'Attendance Marked',
      description: item.checkOut
        ? 'Check-in and check-out completed'
        : 'Checked in successfully',
      date: item.checkOut || item.checkIn,
      status: item.status,
      icon: CalendarCheck,
      color: 'bg-green-100 text-green-600'
    }))

  ].sort((a, b) => {

    const first = Date.parse(a.date) || 0
    const second = Date.parse(b.date) || 0

    return second - first

  }).slice(0, 6)

  const statusStyles = {
    Pending: 'bg-orange-100 text-orange-700',
    Approved: 'bg-green-100 text-green-700',
    Verified: 'bg-green-100 text-green-700',
    Present: 'bg-green-100 text-green-700',
    Rejected: 'bg-red-100 text-red-700',
    'Checked In': 'bg-blue-100 text-blue-700'
  }

  return (

    <div className="bg-white rounded-xl p-6 shadow-sm">

      <h2 className="text-xl font-bold text-slate-800 mb-6">
        Recent Activities
      </h2>

      {activities.length === 0 ? (

        <div className="text-center py-10">

          <Activity
            size={40}
            className="mx-auto text-gray-300"
          />

          <p className="text-gray-500 mt-3">
            No recent activities yet
          </p>

        </div>

      ) : (

        <div className="space-y-4">

          {activities.map((item) => {

            const Icon = item.icon

            return (

              <div
                key={item.id}
                className="flex flex-wrap items-center gap-4 border-b border-gray-100 pb-4"
              >

                <div className={`p-3 rounded-xl ${item.color}`}>

                  <Icon size={22} />

                </div>

                <div className="flex-1">

                  <h3 className="font-semibold text-slate-800">
                    {item.title}
                  </h3>

                  <p className="text-sm text-gray-500 mt-1">
                    {item.description}
                  </p>

                  <p className="text-xs text-gray-400 mt-1">

                    {Number.isNaN(Date.parse(item.date))
                      ? item.date
                      : new Date(item.date).toLocaleDateString()}

                  </p>

                </div>

                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  statusStyles[item.status] ||
                  'bg-gray-100 text-gray-600'
                }`}>

                  {item.status}

                </span>

              </div>

            )
          })}

        </div>

      )}

    </div>
  )
}

export default RecentActivities
