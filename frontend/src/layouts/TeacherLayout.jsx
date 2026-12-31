
import React from 'react'

import TeacherSidebar from '../components/teacher/TeacherSidebar'
import TeacherNavbar from '../components/teacher/TeacherNavbar'

const TeacherLayout = ({ children }) => {

  return (

    <div className="min-h-screen bg-slate-100">

      <TeacherSidebar />

      <div className="ml-64 min-h-screen">

        <TeacherNavbar />

        <main className="p-6">

          {children}

        </main>

      </div>

    </div>

  )
}

export default TeacherLayout