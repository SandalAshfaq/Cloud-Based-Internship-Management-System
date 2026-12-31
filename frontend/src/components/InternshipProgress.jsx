
import React from 'react'
import { BriefcaseBusiness, CalendarDays } from 'lucide-react'

const InternshipProgress = ({
  internship,
  totalWeeks = 0,
  completedWeeks = 0,
  progress = 0
}) => {

  return (

    <div className="bg-white rounded-xl p-6 shadow-sm">

      <h2 className="text-xl font-bold text-slate-800 mb-6">
        Internship Progress
      </h2>

      {!internship ? (

        <div className="text-center py-12">

          <BriefcaseBusiness
            size={45}
            className="mx-auto text-gray-300"
          />

          <p className="text-gray-500 mt-4">
            No internship details available
          </p>

          <p className="text-sm text-gray-400 mt-2">
            Submit your offer letter to get started
          </p>

        </div>

      ) : (

        <div className="space-y-5">

          <div className="flex items-center gap-4">

            <div className="bg-blue-100 text-blue-700 p-4 rounded-xl">

              <BriefcaseBusiness size={28} />

            </div>

            <div>

              <h3 className="font-bold text-slate-800">
                {internship.company}
              </h3>

              <p className="text-sm text-gray-500">
                {internship.position}
              </p>

            </div>

          </div>

          <div className="bg-slate-50 rounded-lg p-4 space-y-3">

            <p className="flex items-center gap-2 text-sm text-gray-600">

              <CalendarDays size={18} />

              Start Date: {internship.startDate}

            </p>

            <p className="flex items-center gap-2 text-sm text-gray-600">

              <CalendarDays size={18} />

              End Date: {internship.endDate}

            </p>

            <p className="text-sm text-gray-600">

              Supervisor: {internship.supervisor}

            </p>

            <p className="text-sm text-gray-600">

              Type: {internship.internshipType}

            </p>

          </div>

          <div>

            <div className="flex justify-between mb-3">

              <p className="font-medium text-gray-700">
                Report Submission Progress
              </p>

              <p className="font-bold text-blue-700">
                {progress}%
              </p>

            </div>

            <div className="w-full bg-gray-200 rounded-full h-3">

              <div
                className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />

            </div>

            <p className="text-sm text-gray-500 mt-3">

              {completedWeeks} of {totalWeeks} weekly reports submitted

            </p>

          </div>

          <div className="flex justify-between items-center">

            <p className="text-sm text-gray-500">
              Offer Verification
            </p>

            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
              internship.status === 'Verified'
                ? 'bg-green-100 text-green-700'
                : 'bg-orange-100 text-orange-700'
            }`}>

              {internship.status}

            </span>

          </div>

        </div>

      )}

    </div>
  )
}

export default InternshipProgress
