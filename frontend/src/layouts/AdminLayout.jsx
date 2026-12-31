
import React from 'react'
import AdminSidebar from '../components/admin/AdminSidebar'

const AdminLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50">
      <AdminSidebar />

      <main className="min-h-screen ml-64">
        {children}
      </main>
    </div>
  )
}

export default AdminLayout
