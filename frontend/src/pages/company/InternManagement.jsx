
import React, { useEffect, useState } from 'react'
import {
  Users,
  Mail,
  Phone,
  GraduationCap,
  Briefcase,
  MapPin,
  CalendarDays,
  Search
} from 'lucide-react'

const InternManagement = () => {
  const [profile, setProfile] = useState(null)
  const [offers, setOffers] = useState([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    const savedProfile = JSON.parse(
      localStorage.getItem('demoStudentProfile') || 'null'
    )

    const savedOffers = JSON.parse(
      localStorage.getItem('companyGeneratedOfferLetters') || '[]'
    )

    setProfile(savedProfile)
    setOffers(savedOffers)
  }, [])

  const filteredOffers = offers.filter(offer =>
    `${offer.studentName || ''} ${offer.rollNo || ''} ${offer.position || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const formatDate = date => {
    if (!date) return 'Not provided'

    return new Date(date).toLocaleDateString()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Intern Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          View student profiles and manage internship details.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Student Profile</p>
            <Users className="text-indigo-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-800">
            {profile ? 1 : 0}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Available student profiles
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Generated Offers</p>
            <Briefcase className="text-indigo-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-800">
            {offers.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Company offer letters
          </p>
        </div>
      </div>

      {profile && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="mb-5 text-lg font-bold text-slate-800">
            Student Profile
          </h2>

          <div className="flex flex-col gap-5 sm:flex-row">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-2xl font-bold text-indigo-700">
              {profile.name?.charAt(0)?.toUpperCase() || 'S'}
            </div>

            <div className="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-400">Full Name</p>
                <p className="font-semibold text-slate-800">
                  {profile.name || 'Not provided'}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Roll Number</p>
                <p className="font-semibold text-slate-800">
                  {profile.rollNo || 'Not provided'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Mail size={17} className="text-indigo-500" />
                <span className="text-sm text-slate-600">
                  {profile.email || 'Not provided'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Phone size={17} className="text-indigo-500" />
                <span className="text-sm text-slate-600">
                  {profile.phone || 'Not provided'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <GraduationCap size={17} className="text-indigo-500" />
                <span className="text-sm text-slate-600">
                  {profile.department || 'Not provided'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <MapPin size={17} className="text-indigo-500" />
                <span className="text-sm text-slate-600">
                  {profile.address || 'Not provided'}
                </span>
              </div>

              <div>
                <p className="text-xs text-slate-400">Semester</p>
                <p className="font-medium text-slate-700">
                  {profile.semester || 'Not provided'}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Skills</p>
                <p className="font-medium text-slate-700">
                  {Array.isArray(profile.skills)
                    ? profile.skills.join(', ')
                    : profile.skills || 'Not provided'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-bold text-slate-800">
          Internship Records
        </h2>

        <div className="relative mb-5">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by student, roll number or position..."
            className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 outline-none focus:border-indigo-500"
          />
        </div>

        {filteredOffers.length === 0 ? (
          <div className="py-10 text-center">
            <Briefcase size={35} className="mx-auto text-slate-300" />
            <p className="mt-3 font-medium text-slate-600">
              No internship records found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Generate an offer letter to create an internship record.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOffers.map((offer, index) => (
              <div
                key={offer.id || index}
                className="rounded-lg border border-slate-200 p-5"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row">
                  <div>
                    <h3 className="font-bold text-slate-800">
                      {offer.studentName || 'Student'}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {offer.rollNo || 'Roll number unavailable'}
                    </p>
                  </div>

                  <span className="h-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                    Offer Generated
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <p className="text-xs text-slate-400">Position</p>
                    <p className="font-medium text-slate-700">
                      {offer.position || 'Not provided'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Company</p>
                    <p className="font-medium text-slate-700">
                      {offer.companyName || 'Not provided'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Student Email</p>
                    <p className="font-medium text-slate-700">
                      {offer.studentEmail || 'Not provided'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Supervisor</p>
                    <p className="font-medium text-slate-700">
                      {offer.supervisor || 'Not provided'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Start Date</p>
                    <p className="font-medium text-slate-700">
                      {formatDate(offer.startDate)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">End Date</p>
                    <p className="font-medium text-slate-700">
                      {formatDate(offer.endDate)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default InternManagement
