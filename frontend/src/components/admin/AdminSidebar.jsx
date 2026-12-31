
import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  FileText,
  LogOut
} from 'lucide-react'

const AdminSidebar = () => {
  const menuItems = [
    {
      name: 'Dashboard',
      path: '/admin/dashboard',
      icon: LayoutDashboard
    },
    {
      name: 'Students',
      path: '/admin/students',
      icon: Users
    },
    {
      name: 'Companies',
      path: '/admin/companies',
      icon: Building2
    },
    {
      name: 'Internships',
      path: '/admin/internships',
      icon: Briefcase
    },
    {
      name: 'Reports',
      path: '/admin/reports',
      icon: FileText
    }
  ]

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col bg-slate-900 text-white">
      <div className="border-b border-slate-700 p-6">
        <h2 className="text-xl font-bold">InternHub</h2>
        <p className="mt-1 text-xs text-slate-400">
          University Administration
        </p>
      </div>

      <nav className="flex-1 space-y-2 p-4">
        {menuItems.map(item => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                  isActive
                    ? 'bg-orange-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800'
                }`
              }
            >
              <Icon size={19} />
              {item.name}
            </NavLink>
          )
        })}
      </nav>

      <button
        onClick={() => {
          window.location.href = '/'
        }}
        className="flex items-center gap-3 border-t border-slate-700 p-5 text-sm text-slate-300 hover:bg-slate-800"
      >
        <LogOut size={19} />
        Logout
      </button>
    </aside>
  )
}

export default AdminSidebar
