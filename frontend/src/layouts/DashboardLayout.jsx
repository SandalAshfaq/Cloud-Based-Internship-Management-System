
import React from 'react'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'

const DashboardLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-slate-100">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">

        <Navbar />

        <main className="p-6 flex-1">
          {children}
        </main>

      </div>

    </div>
  )
}

export default DashboardLayout
