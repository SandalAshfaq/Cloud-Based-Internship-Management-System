import React from 'react'
import { Bell, Building2 } from 'lucide-react'

const CompanyNavbar = () => {
  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
      <div>
        <h2 className="text-xl font-bold text-slate-800">
          Company Dashboard
        </h2>
        <p className="text-sm text-slate-500">
          Manage your internship activities
        </p>
      </div>

      <div className="flex items-center gap-5">
        <button className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100">
          <Bell size={21} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500"></span>
        </button>

        <div className="flex items-center gap-3 border-l border-slate-200 pl-5">
          <div className="rounded-full bg-blue-100 p-2 text-blue-700">
            <Building2 size={20} />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-800">
              Company Account
            </p>
            <p className="text-xs text-slate-500">
              Internship Supervisor
            </p>
          </div>
        </div>
      </div>
    </header>
  )
}

export default CompanyNavbar