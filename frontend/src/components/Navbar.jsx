
import React from 'react'
import { Bell, GraduationCap } from 'lucide-react'

const Navbar = () => {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">

      <div className="flex items-center gap-3">

        <GraduationCap
          size={25}
          className="text-blue-700"
        />

        <h2 className="text-xl font-semibold text-slate-800">
          Student Portal
        </h2>

      </div>

      <div className="flex items-center gap-5">

        {/* Notification Icon */}
        <div className="relative">

          <Bell size={23} className="text-gray-600" />

        </div>

        {/* User Profile */}
        <div className="flex items-center gap-3">

          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
            S
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-800">
              Student
            </h3>

            <p className="text-xs text-gray-500">
              Student Account
            </p>
          </div>

        </div>

      </div>

    </header>
  )
}

export default Navbar
