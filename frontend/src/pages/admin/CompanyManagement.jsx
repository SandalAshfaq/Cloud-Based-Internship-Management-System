
import React, { useEffect, useState } from 'react'
import { Building2, Search, Briefcase } from 'lucide-react'
import { fetchAdminCompanies } from '../../services/adminService'

const CompanyManagement = () => {
  const [companies, setCompanies] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadCompanies = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await fetchAdminCompanies()
        setCompanies(data)
      } catch (err) {
        console.error('Companies loading error:', err)
        setError('Failed to load registered companies.')
      } finally {
        setLoading(false)
      }
    }

    loadCompanies()
  }, [])

  const filtered = companies.filter(company =>
    company.name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Company Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          View companies participating in the internship program.
        </p>
      </div>

      <div className="rounded-xl border bg-white p-5">
        <div className="flex items-center gap-3">
          <Building2 className="text-purple-600" />
          <div>
            <p className="text-sm text-slate-500">Registered Companies</p>
            <p className="text-2xl font-bold">{companies.length}</p>
          </div>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3.5 text-slate-400" size={18} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search company..."
          className="w-full rounded-lg border bg-white py-3 pl-10 pr-4 outline-none focus:border-indigo-500"
        />
      </div>

      {loading ? (
        <p className="text-center text-slate-500">Loading companies...</p>
      ) : error ? (
        <p className="rounded-xl border bg-white p-8 text-center text-red-500">
          {error}
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map(company => (
            <div key={company.id} className="rounded-xl border bg-white p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-purple-50 p-3">
                  <Building2 className="text-purple-600" />
                </div>
                <h2 className="font-bold text-slate-800">
                  {company.name}
                </h2>
              </div>

              <p className="mt-4 text-sm text-slate-500">
                {company.address || 'Address not provided'}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                {company.email}
              </p>

              <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
                <Briefcase size={17} />
                {company.offers} generated offer(s)
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <p className="col-span-full rounded-xl border bg-white p-10 text-center text-slate-500">
              No company records found.
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default CompanyManagement
