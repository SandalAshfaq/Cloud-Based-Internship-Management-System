
import React from 'react'

import CompanySidebar from '../components/company/CompanySidebar'
import CompanyNavbar from '../components/company/CompanyNavbar'

const CompanyLayout = ({ children }) => {

  return (

    <div className="min-h-screen bg-slate-100">

      <CompanySidebar />

      <div className="ml-64 min-h-screen">

        <CompanyNavbar />

        <main className="p-6">

          {children}

        </main>

      </div>

    </div>

  )
}

export default CompanyLayout
