
import React from 'react'
import { GraduationCap } from 'lucide-react'

const TeacherNavbar = () => {

  return (

    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-30">

      <div className="flex items-center gap-3">

        <GraduationCap
          size={27}
          className="text-blue-700"
        />

        <div>

          <h2 className="font-bold text-slate-800">
            Teacher Portal
          </h2>

          <p className="text-xs text-gray-500">
            University Internship Management System
          </p>

        </div>

      </div>

      <div className="flex items-center gap-3">

        <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg">
          T
        </div>

        <div>

          <h3 className="font-semibold text-sm text-slate-800">
            Teacher
          </h3>

          <p className="text-xs text-gray-500">
            Faculty Supervisor
          </p>

        </div>

      </div>

    </header>

  )
}

export default TeacherNavbar