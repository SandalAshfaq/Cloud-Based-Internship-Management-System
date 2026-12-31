
import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'

import {
  Building2,
  LayoutDashboard,
  Users,
  FileCheck,
  CalendarCheck,
  CalendarDays,
  ChartNoAxesCombined,
  LogOut,
  GraduationCap,
  Award,
  ClipboardCheck
} from 'lucide-react'

const CompanySidebar = () => {
  const navigate = useNavigate()

  const menuItems = [
    {
      name: 'Dashboard',
      path: '/company/dashboard',
      icon: LayoutDashboard,
      enabled: true
    },
    {
      name: 'Generate Offer Letter',
      path: '/company/generate-offer',
      icon: FileCheck,
      enabled: true
    },
    {
      name: 'Recommendation Letters',
      path: '/company/recommendations',
      icon: GraduationCap,
      enabled: true
    },
    {
      name: 'Completion Certificate',
      path: '/company/completion-certificate',
      icon: Award,
      enabled: true
    },
    {
      name: 'Attendance',
      path: '/company/attendance',
      icon: ClipboardCheck,
      enabled: true
    },
    {
      name: 'Leave Requests',
      path: '/company/leaves',
      icon: CalendarDays,
      enabled: true
    },
    {
      name: 'Interns',
      path: '/company/interns',
      icon: Users,
      enabled: true
    },
    {
      name: 'Internship Progress',
      path: '/company/progress',
      icon: ChartNoAxesCombined,
      enabled: true
    }
  ]

  return (
    <aside className="w-64 min-h-screen bg-[#102449] text-white flex flex-col fixed left-0 top-0 bottom-0 overflow-y-auto">

      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <Building2
            size={35}
            className="text-blue-300 shrink-0"
          />

          <div>
            <h2 className="font-bold text-lg">
              Internship Portal
            </h2>

            <p className="text-xs text-blue-300">
              Company Panel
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

          if (!item.enabled) {
            return (
              <div
                key={item.path}
                title="Module coming soon"
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-blue-200/50 cursor-not-allowed"
              >
                <Icon size={20} />

                <span className="text-sm">
                  {item.name}
                </span>
              </div>
            )
          }

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition ${isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-blue-100 hover:bg-white/10'
                }`
              }
            >
              <Icon size={20} />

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

export default CompanySidebar
