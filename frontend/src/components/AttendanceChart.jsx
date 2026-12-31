
import React from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

import { getWorkingHours } from '../services/studentService'

const AttendanceChart = ({ attendance = [] }) => {

  const chartData = Array.from(
    { length: 7 },
    (_, index) => {

      const date = new Date()

      date.setDate(date.getDate() - (6 - index))

      const year = date.getFullYear()

      const month = String(
        date.getMonth() + 1
      ).padStart(2, '0')

      const day = String(
        date.getDate()
      ).padStart(2, '0')

      const dateKey = `${year}-${month}-${day}`

      const record = attendance.find(
        (item) => item.date === dateKey
      )

      return {
        day: date.toLocaleDateString('en-US', {
          weekday: 'short'
        }),
        hours: record
          ? Number(getWorkingHours(record).toFixed(2))
          : 0
      }
    }
  )

  return (

    <div className="bg-white rounded-xl p-6 shadow-sm">

      <h2 className="text-xl font-bold text-slate-800">
        Attendance Overview
      </h2>

      <p className="text-sm text-gray-500 mt-1 mb-6">
        Working hours during the last 7 days
      </p>

      <ResponsiveContainer width="100%" height={280}>

        <BarChart data={chartData}>

          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
          />

          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            allowDecimals={true}
            domain={[0, 'auto']}
          />

          <Tooltip
            formatter={(value) => [
              `${value} hours`,
              'Working Hours'
            ]}
          />

          <Bar
            dataKey="hours"
            fill="#2563eb"
            radius={[6, 6, 0, 0]}
            barSize={35}
          />

        </BarChart>

      </ResponsiveContainer>

    </div>
  )
}

export default AttendanceChart
