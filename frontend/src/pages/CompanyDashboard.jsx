
import React, { useState, useEffect } from 'react'

import {
  Users,
  FileText,
  CalendarCheck,
  CalendarDays,
  Building2,
  ArrowRight,
  UserRound
} from 'lucide-react'

import { Link } from 'react-router-dom'

import CompanyLayout from '../layouts/CompanyLayout'
import StatCard from '../components/StatCard'
import AttendanceChart from '../components/AttendanceChart'

import {
  getCompanyDashboardData
} from '../services/companyService'

const CompanyDashboard = () => {

  const [data, setData] = useState(
    getCompanyDashboardData
  )

  useEffect(() => {

    const refreshData = () => {
      setData(getCompanyDashboardData())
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
      title: 'Verified Interns',
      value: data.totalInterns,
      icon: Users,
      color: 'bg-blue-100 text-blue-600',
      description: 'Students with verified offers'
    },
    {
      title: 'Pending Offers',
      value: data.pendingOffers,
      icon: FileText,
      color: 'bg-orange-100 text-orange-600',
      description: 'Awaiting verification'
    },
    {
      title: 'Attendance Days',
      value: data.presentDays,
      icon: CalendarCheck,
      color: 'bg-green-100 text-green-600',
      description: 'Recorded attendance days'
    },
    {
      title: 'Pending Leaves',
      value: data.pendingLeaves,
      icon: CalendarDays,
      color: 'bg-purple-100 text-purple-600',
      description: 'Leave requests awaiting review'
    }
  ]

  const pendingOffers = data.offers.filter(
    (item) => item.status === 'Pending'
  )

  return (

    <CompanyLayout>

      <div className="space-y-6">

        {/* Heading */}
        <div>

          <h1 className="text-3xl font-bold text-slate-800">
            Company Dashboard
          </h1>

          <p className="text-gray-500 mt-2">
            Manage interns and internship activities
          </p>

        </div>

        {/* Welcome Banner */}
        <div className="bg-linear-to-r from-[#102449] to-blue-700 rounded-2xl p-8 text-white">

          <p className="text-sm text-blue-200">
            INDUSTRY SUPERVISOR PORTAL
          </p>

          <h2 className="text-3xl font-bold mt-3">
            Welcome, Company Supervisor!
          </h2>

          <p className="text-blue-100 mt-3">
            Verify internship offers, monitor attendance
            and manage student internship activities.
          </p>

          <Link
            to="/company/offers"
            className="inline-flex items-center gap-2 bg-white text-blue-800 px-5 py-3 rounded-lg font-semibold mt-6 hover:bg-blue-50"
          >

            Review Offer Letters

            <ArrowRight size={18} />

          </Link>

        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

          {stats.map((stat) => (

            <StatCard
              key={stat.title}
              {...stat}
            />

          ))}

        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

          {/* Intern Overview */}
          <div className="bg-white rounded-xl p-6 shadow-sm">

            <h2 className="text-xl font-bold text-slate-800 mb-6">
              Intern Overview
            </h2>

            {data.internship && data.profile.name ? (

              <div className="space-y-5">

                <div className="flex items-center gap-4">

                  <div className="w-16 h-16 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center">

                    <UserRound size={32} />

                  </div>

                  <div className="flex-1">

                    <h3 className="font-bold text-slate-800">
                      {data.profile.name}
                    </h3>

                    <p className="text-sm text-gray-500">
                      {data.profile.rollNo}
                    </p>

                    <p className="text-sm text-gray-500">
                      {data.internship.position}
                    </p>

                  </div>

                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                    Verified
                  </span>

                </div>

                <div className="grid grid-cols-2 gap-4">

                  {[
                    ['Company', data.internship.company],
                    ['Department', data.profile.department],
                    ['Start Date', data.internship.startDate],
                    ['End Date', data.internship.endDate]
                  ].map(([label, value]) => (

                    <div
                      key={label}
                      className="bg-slate-50 rounded-lg p-4"
                    >

                      <p className="text-xs text-gray-500">
                        {label}
                      </p>

                      <p className="font-semibold text-sm mt-2">
                        {value || 'Not available'}
                      </p>

                    </div>

                  ))}

                </div>

              </div>

            ) : (

              <div className="text-center py-10">

                <Users
                  size={45}
                  className="mx-auto text-gray-300"
                />

                <p className="text-gray-500 mt-4">
                  No verified intern profile available
                </p>

              </div>

            )}

          </div>

          {/* Pending Offers */}
          <div className="bg-white rounded-xl p-6 shadow-sm">

            <div className="flex items-center justify-between mb-6">

              <h2 className="text-xl font-bold text-slate-800">
                Pending Offer Letters
              </h2>

              <Link
                to="/company/offers"
                className="text-blue-600 text-sm font-semibold hover:underline"
              >

                View All

              </Link>

            </div>

            {pendingOffers.length === 0 ? (

              <p className="text-gray-500 text-center py-10">
                No pending offer letters
              </p>

            ) : (

              <div className="space-y-4">

                {pendingOffers.slice(0, 5).map((offer) => (

                  <div
                    key={offer.id}
                    className="flex items-center gap-4 border-b border-gray-100 pb-4"
                  >

                    <div className="bg-blue-100 text-blue-700 p-3 rounded-lg">

                      <Building2 size={24} />

                    </div>

                    <div className="flex-1">

                      <h3 className="font-semibold text-slate-800">
                        {offer.company}
                      </h3>

                      <p className="text-sm text-gray-500">
                        {offer.position}
                      </p>

                    </div>

                    <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs">
                      Pending
                    </span>

                  </div>

                ))}

              </div>

            )}

          </div>

        </div>

        {/* Attendance Chart */}
        <AttendanceChart attendance={data.attendance} />

        {/* Internship Activity Summary */}
        <div className="bg-white rounded-xl p-6 shadow-sm">

          <h2 className="text-xl font-bold text-slate-800 mb-5">
            Internship Activity Summary
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            {[
              [
                'Recorded Working Hours',
                `${data.totalHours.toFixed(1)}h`,
                'bg-blue-50 text-blue-700'
              ],
              [
                'Approved Weekly Reports',
                data.approvedReports,
                'bg-green-50 text-green-700'
              ],
              [
                'Approved Leaves',
                data.approvedLeaves,
                'bg-purple-50 text-purple-700'
              ]
            ].map(([label, value, color]) => (

              <div
                key={label}
                className={`rounded-xl p-5 text-center ${color}`}
              >

                <h3 className="text-3xl font-bold">
                  {value}
                </h3>

                <p className="text-sm mt-2">
                  {label}
                </p>

              </div>

            ))}

          </div>

        </div>

      </div>

    </CompanyLayout>

  )
}

export default CompanyDashboard
