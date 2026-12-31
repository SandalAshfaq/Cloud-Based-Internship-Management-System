
import React, { useState, useEffect } from 'react'
import {
  CalendarCheck,
  ClipboardList,
  CalendarDays,
  BriefcaseBusiness,
  ArrowRight
} from 'lucide-react'

import { Link } from 'react-router-dom'

import DashboardLayout from '../layouts/DashboardLayout'
import StatCard from '../components/StatCard'
import AttendanceChart from '../components/AttendanceChart'
import InternshipProgress from '../components/InternshipProgress'
import RecentActivities from '../components/RecentActivities'

import { getDashboardData } from '../services/studentService'

const StudentDashboard = () => {

  const [data, setData] = useState(getDashboardData)

  useEffect(() => {

    const refreshData = () => {
      setData(getDashboardData())
    }

    window.addEventListener('storage', refreshData)
    window.addEventListener('focus', refreshData)

    return () => {
      window.removeEventListener('storage', refreshData)
      window.removeEventListener('focus', refreshData)
    }

  }, [])

  const stats = [

    {
      title: 'Attendance',
      value: `${data.presentDays} Days`,
      icon: CalendarCheck,
      color: 'bg-green-100 text-green-600',
      description: `${data.totalHours.toFixed(1)} working hours`
    },

    {
      title: 'Weekly Reports',
      value: data.totalWeeks
        ? `${data.reports.length}/${data.totalWeeks}`
        : String(data.reports.length),
      icon: ClipboardList,
      color: 'bg-blue-100 text-blue-600',
      description: `${data.approvedReports} approved reports`
    },

    {
      title: 'Leave Requests',
      value: data.leaves.length,
      icon: CalendarDays,
      color: 'bg-orange-100 text-orange-600',
      description: `${data.pendingLeaves} pending requests`
    },

    {
      title: 'Internship Status',
      value: !data.internship
        ? 'Not Started'
        : data.internship.status === 'Verified'
          ? 'Verified'
          : 'Pending',
      icon: BriefcaseBusiness,
      color: 'bg-purple-100 text-purple-600',
      description: data.internship?.company ||
        'No company registered'
    }

  ]

  const quickActions = [

    {
      title: 'Mark Attendance',
      description: 'Check in or check out',
      path: '/student/attendance',
      icon: CalendarCheck,
      color: 'bg-green-100 text-green-600'
    },

    {
      title: 'Submit Weekly Report',
      description: 'Update your internship activities',
      path: '/student/reports',
      icon: ClipboardList,
      color: 'bg-blue-100 text-blue-600'
    },

    {
      title: 'Apply for Leave',
      description: 'Submit a new leave request',
      path: '/student/leave',
      icon: CalendarDays,
      color: 'bg-orange-100 text-orange-600'
    }

  ]

  return (

    <DashboardLayout>

      <div className="space-y-6">

        {/* Page Heading */}
        <div>

          <h1 className="text-3xl font-bold text-slate-800">
            Student Dashboard
          </h1>

          <p className="text-gray-500 mt-2">
            Monitor your internship activities and progress
          </p>

        </div>

        {/* Welcome Banner */}
        <div className="bg-linear-to-r from-[#102449] to-blue-700 rounded-2xl p-8 text-white">

          <p className="text-blue-200 text-sm">
            UNIVERSITY INTERNSHIP MANAGEMENT SYSTEM
          </p>

          <h2 className="text-3xl font-bold mt-3">

            Welcome back, {data.profile.name || 'Student'}!

          </h2>

          <p className="text-blue-100 mt-3">

            Manage your internship, track attendance,
            submit reports and monitor your progress.

          </p>

          {data.profile.rollNo && (

            <p className="text-sm text-blue-200 mt-4">

              {data.profile.rollNo} |
              {' '}{data.profile.department}

            </p>

          )}

          <Link
            to="/student/profile"
            className="inline-flex items-center gap-2 bg-white text-blue-800 px-5 py-3 rounded-lg font-semibold mt-6 hover:bg-blue-50"
          >

            View My Profile

            <ArrowRight size={18} />

          </Link>

        </div>

        {/* Dynamic Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

          {stats.map((stat) => (

            <StatCard
              key={stat.title}
              {...stat}
            />

          ))}

        </div>

        {/* Attendance and Internship Progress */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

          <AttendanceChart
            attendance={data.attendance}
          />

          <InternshipProgress
            internship={data.internship}
            totalWeeks={data.totalWeeks}
            completedWeeks={data.reports.length}
            progress={data.progress}
          />

        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl p-6 shadow-sm">

          <h2 className="text-xl font-bold text-slate-800 mb-5">
            Quick Actions
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            {quickActions.map((action) => {

              const Icon = action.icon

              return (

                <Link
                  key={action.path}
                  to={action.path}
                  className="border border-gray-200 rounded-xl p-5 hover:border-blue-400 hover:bg-blue-50 transition"
                >

                  <div className={`w-fit p-3 rounded-lg ${action.color}`}>

                    <Icon size={24} />

                  </div>

                  <h3 className="font-semibold text-slate-800 mt-4">
                    {action.title}
                  </h3>

                  <p className="text-sm text-gray-500 mt-2">
                    {action.description}
                  </p>

                  <ArrowRight
                    size={19}
                    className="text-blue-600 mt-4"
                  />

                </Link>

              )
            })}

          </div>

        </div>

        {/* Recent Activities */}
        <RecentActivities data={data} />

      </div>

    </DashboardLayout>
  )
}

export default StudentDashboard
