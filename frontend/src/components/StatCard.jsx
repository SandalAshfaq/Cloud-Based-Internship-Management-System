
import React from 'react'

const StatCard = ({ title, value, icon: Icon, color, description }) => {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition">

      <div className="flex items-center justify-between">

        <div>
          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <h2 className="text-3xl font-bold text-slate-800 mt-2">
            {value}
          </h2>
        </div>

        <div className={`p-3 rounded-xl ${color}`}>
          <Icon size={25} />
        </div>

      </div>

      <p className="text-xs text-gray-500 mt-4">
        {description}
      </p>

    </div>
  )
}

export default StatCard
