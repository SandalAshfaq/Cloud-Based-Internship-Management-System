
import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  GraduationCap,
  LayoutDashboard,
  UserRound,
  FileText,
  FileUp,
  CalendarCheck,
  CalendarDays,
  ClipboardList,
  LogOut
} from 'lucide-react'

const Sidebar = () => {

  const navigate = useNavigate()

  const menuItems = [
    {
      name: 'Dashboard',
      icon: LayoutDashboard,
      path: '/student/dashboard'
    },
    {
      name: 'My Profile',
      icon: UserRound,
      path: '/student/profile'
    },
    {
      name: 'Recommendation',
      icon: FileText,
      path: '/student/recommendation'
    },
    {
      name: 'Offer Letter',
      icon: FileUp,
      path: '/student/offer-letter'
    },
    {
      name: 'Attendance',
      icon: CalendarCheck,
      path: '/student/attendance'
    },
    {
      name: 'Leave Application',
      icon: CalendarDays,
      path: '/student/leave'
    },
    {
      name: 'Weekly Reports',
      icon: ClipboardList,
      path: '/student/reports'
    }
  ]

  return (
    <aside className="w-64 min-h-screen bg-[#102449] text-white flex flex-col shrink-0">

      {/* Logo */}
      <div className="p-6 border-b border-white/10">

        <div className="flex items-center gap-3">

          <GraduationCap
            size={35}
            className="text-blue-300 shrink-0"
          />

          <div>
            <h1 className="font-bold text-lg">
              Internship Portal
            </h1>

            <p className="text-xs text-blue-300">
              UET Mardan
            </p>
          </div>

        </div>

      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">

        <p className="text-xs text-blue-300 uppercase px-3 mb-4">
          Main Menu
        </p>

        {menuItems.map((item) => {

          const Icon = item.icon

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-blue-100 hover:bg-white/10'
                }`
              }
            >

              <Icon size={20} />

              <span className="text-sm">
                {item.name}
              </span>

            </NavLink>
          )
        })}

      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/10">

        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-red-300 hover:bg-red-500/10 cursor-pointer"
        >

          <LogOut size={20} />

          <span>Logout</span>

        </button>

      </div>

    </aside>
  )
}

export default Sidebar
