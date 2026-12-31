
import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'

import {
  GraduationCap,
  LayoutDashboard,
  Users,
  FileText,
  FileCheck,
  ClipboardList,
  ClipboardCheck,
  ChartNoAxesCombined,
  CalendarCheck,
  LogOut
} from 'lucide-react'

const TeacherSidebar = () => {

  const navigate = useNavigate()

  const menuItems = [
    {
      name: 'Dashboard',
      path: '/teacher/dashboard',
      icon: LayoutDashboard,
      enabled: true
    },
    {
      name: 'Students',
      path: '/teacher/students',
      icon: Users,
      enabled: true
    },
    {
      name: 'Recommendation Requests',
      path: '/teacher/recommendations',
      icon: FileText,
      enabled: true
    },
    {
      name: 'Recommendation Letters',
      path: '/teacher/letters',
      icon: FileCheck,
      enabled: true
    },
    {
      name: 'Offer Letter Verification',
      path: '/teacher/offer-letters',
      icon: ClipboardCheck,
      enabled: true
    },
    {
      name: 'Attendance Verification',
      path: '/teacher/attendance',
      icon: CalendarCheck,
      enabled: true
    },
    {
      name: 'Weekly Reports',
      path: '/teacher/reports',
      icon: ClipboardList,
      enabled: true
    },
    {
      name: 'Internship Monitoring',
      path: '/teacher/monitoring',
      icon: ChartNoAxesCombined,
      enabled: true
    }
  ]

  return (
    <aside className="w-64 min-h-screen bg-[#102449] text-white flex flex-col fixed left-0 top-0 bottom-0 overflow-y-auto">

      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <GraduationCap size={36} className="text-blue-300 shrink-0" />

          <div>
            <h2 className="font-bold text-lg">
              Internship Portal
            </h2>
            <p className="text-xs text-blue-300">
              Teacher Panel
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">

        <p className="text-xs text-blue-300 uppercase tracking-wider px-3 mb-4">
          Main Menu
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-blue-100 hover:bg-white/10'
                }`
              }
            >
              <Icon size={20} className="shrink-0" />

              <span className="text-sm font-medium">
                {item.name}
              </span>
            </NavLink>
          )
        })}

      </nav>

      <div className="p-4 border-t border-white/10">
        <button
          onClick={() => navigate('/')}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-300 hover:bg-red-500/10 cursor-pointer"
        >
          <LogOut size={21} />
          Logout
        </button>
      </div>

    </aside>
  )
}

export default TeacherSidebar
