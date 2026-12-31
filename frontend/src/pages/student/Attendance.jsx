
import React, { useState, useEffect } from 'react'
import {
  MapPin,
  LocateFixed,
  Clock,
  CalendarCheck,
  CheckCircle2,
  LogIn,
  LogOut,
  ExternalLink
} from 'lucide-react'

import DashboardLayout from '../../layouts/DashboardLayout'
import StatCard from '../../components/StatCard'

import {
  fetchStudentAttendance,
  studentCheckIn,
  studentCheckOut
} from '../../services/studentService'

const Attendance = () => {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [location, setLocation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [records, setRecords] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  // Load attendance from MySQL
  const loadAttendance = async () => {
    try {
      const data = await fetchStudentAttendance()
      setRecords(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load attendance')
    }
  }

  useEffect(() => {
    loadAttendance()

    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const getLocalDate = (date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const today = getLocalDate(currentTime)

  const todayRecord = records.find(
    (record) => String(record.attendanceDate).slice(0, 10) === today
  )

  const openRecord = records.find(
    (record) => record.checkIn && !record.checkOut
  )

  const formatTime = (time) => {
    if (!time) return '--'

    return new Date(time).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  }

  const calculateHours = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return 0

    return Math.max(
      0,
      (new Date(checkOut) - new Date(checkIn)) / 3600000
    )
  }

  // GPS Location
  const getGPSLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported'))
        return
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
          })
        },
        (err) => {
          if (err.code === 1) {
            reject(new Error('Location permission denied'))
          } else if (err.code === 2) {
            reject(new Error('Location unavailable'))
          } else {
            reject(new Error('Location request timed out'))
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 20000,
          maximumAge: 0
        }
      )
    })
  }

  const handleLocation = async () => {
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const gps = await getGPSLocation()
      setLocation(gps)
      setMessage('Current location detected successfully')
    } catch (err) {
      setLocation(null)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Check In - Save to MySQL
  const handleCheckIn = async () => {
    setError('')
    setMessage('')

    if (todayRecord) {
      setError('Attendance already marked for today')
      return
    }

    if (openRecord) {
      setError('Please check out of your previous session first')
      return
    }

    setLoading(true)

    try {
      const gps = await getGPSLocation()
      setLocation(gps)

      const locationText = `${gps.latitude},${gps.longitude}`

      const result = await studentCheckIn(locationText)

      setMessage(result.message || 'Check-in successful!')
      await loadAttendance()
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Check-in failed')
    } finally {
      setLoading(false)
    }
  }

  // Check Out - Update MySQL
  const handleCheckOut = async () => {
    setError('')
    setMessage('')

    if (!openRecord) {
      setError('Please check in first')
      return
    }

    setLoading(true)

    try {
      const gps = await getGPSLocation()
      setLocation(gps)

      const locationText = `${gps.latitude},${gps.longitude}`

      const result = await studentCheckOut(locationText)

      setMessage(result.message || 'Check-out successful!')
      await loadAttendance()
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Check-out failed')
    } finally {
      setLoading(false)
    }
  }

  const presentDays = records.filter(
    (record) => record.status === 'Present' && record.checkOut
  ).length

  const totalHours = records.reduce(
    (total, record) =>
      total + calculateHours(record.checkIn, record.checkOut),
    0
  )

  const stats = [
    {
      title: 'Present Days',
      value: presentDays,
      icon: CalendarCheck,
      color: 'bg-green-100 text-green-600',
      description: 'Completed attendance days'
    },
    {
      title: 'Working Hours',
      value: `${totalHours.toFixed(1)}h`,
      icon: Clock,
      color: 'bg-blue-100 text-blue-600',
      description: 'Total completed working hours'
    },
    {
      title: "Today's Status",
      value: todayRecord
        ? todayRecord.checkOut
          ? 'Present'
          : 'Checked In'
        : 'Not Marked',
      icon: CheckCircle2,
      color: 'bg-purple-100 text-purple-600',
      description: 'Current attendance status'
    }
  ]

  return (
    <DashboardLayout>
      <div className="space-y-6">

        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            My Attendance
          </h1>
          <p className="text-gray-500 mt-2">
            Track your daily internship attendance
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {stats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm space-y-6">

          <div className="flex items-center gap-3">
            <div className="bg-blue-100 text-blue-700 p-3 rounded-lg">
              <MapPin size={25} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Daily Attendance
              </h2>
              <p className="text-sm text-gray-500">
                Mark attendance using your current location
              </p>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-8 text-center">
            <p className="text-sm text-gray-500">Current Time</p>
            <h2 className="text-4xl font-bold text-[#102449] mt-3">
              {currentTime.toLocaleTimeString('en-US')}
            </h2>
            <p className="text-gray-500 mt-3">
              {currentTime.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>

          <div className="border border-gray-200 rounded-xl p-5">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              <MapPin size={21} className="text-blue-600" />
              GPS Location
            </h3>

            {location ? (
              <div className="mt-4 space-y-2">
                <p className="text-green-600 font-medium">
                  Location detected successfully
                </p>
                <p className="text-sm text-gray-600">
                  Latitude: {location.latitude.toFixed(6)}
                </p>
                <p className="text-sm text-gray-600">
                  Longitude: {location.longitude.toFixed(6)}
                </p>
                <p className="text-sm text-gray-600">
                  Accuracy: {location.accuracy.toFixed(0)} meters
                </p>
                <a
                  href={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-blue-600 text-sm mt-3 hover:underline"
                >
                  <ExternalLink size={17} />
                  View on Google Maps
                </a>
              </div>
            ) : (
              <p className="text-sm text-gray-500 mt-3">
                Location has not been detected yet.
              </p>
            )}
          </div>

          <button
            onClick={handleLocation}
            disabled={loading}
            className="w-full bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg py-3 font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <LocateFixed size={21} />
            {loading ? 'Getting Location...' : 'Get Current Location'}
          </button>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-green-50 rounded-lg p-5">
              <p className="text-sm text-green-700">Check-In Time</p>
              <h3 className="text-xl font-bold text-green-700 mt-2">
                {formatTime(todayRecord?.checkIn)}
              </h3>
            </div>

            <div className="bg-red-50 rounded-lg p-5">
              <p className="text-sm text-red-700">Check-Out Time</p>
              <h3 className="text-xl font-bold text-red-700 mt-2">
                {formatTime(todayRecord?.checkOut)}
              </h3>
            </div>
          </div>

          {openRecord &&
            String(openRecord.attendanceDate).slice(0, 10) !== today && (
              <div className="bg-orange-50 text-orange-700 rounded-lg p-4">
                You have an incomplete session from{' '}
                {String(openRecord.attendanceDate).slice(0, 10)}.
                Please check out first.
              </div>
            )}

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={handleCheckIn}
              disabled={loading || !!todayRecord || !!openRecord}
              className="bg-green-600 hover:bg-green-700 text-white py-4 rounded-lg font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <LogIn size={21} />
              Check In
            </button>

            <button
              onClick={handleCheckOut}
              disabled={loading || !openRecord}
              className="bg-red-600 hover:bg-red-700 text-white py-4 rounded-lg font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <LogOut size={21} />
              Check Out
            </button>
          </div>

          {message && (
            <div className="bg-green-50 text-green-700 rounded-lg p-4 flex items-center gap-2">
              <CheckCircle2 size={22} />
              {message}
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-700 rounded-lg p-4">
              {error}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800 mb-5">
            Attendance History
          </h2>

          {records.length === 0 ? (
            <div className="text-center py-12">
              <CalendarCheck size={45} className="mx-auto text-gray-300" />
              <p className="text-gray-500 mt-4">
                No attendance records yet
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 text-gray-600">
                  <tr>
                    <th className="p-4">Date</th>
                    <th className="p-4">Check In</th>
                    <th className="p-4">Check Out</th>
                    <th className="p-4">Working Hours</th>
                    <th className="p-4">Location</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Verification</th>
                  </tr>
                </thead>

                <tbody>
                  {records.map((record) => (
                    <tr
                      key={record.id}
                      className="border-b border-gray-100 hover:bg-slate-50"
                    >
                      <td className="p-4 font-medium">
                        {String(record.attendanceDate).slice(0, 10)}
                      </td>
                      <td className="p-4">{formatTime(record.checkIn)}</td>
                      <td className="p-4">{formatTime(record.checkOut)}</td>
                      <td className="p-4">
                        {record.checkOut
                          ? `${calculateHours(
                              record.checkIn,
                              record.checkOut
                            ).toFixed(2)}h`
                          : 'In Progress'}
                      </td>

                      <td className="p-4">
                        {record.checkInLocation ? (
                          <a
                            href={`https://www.google.com/maps?q=${record.checkInLocation}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 flex items-center gap-1 hover:underline"
                          >
                            <MapPin size={16} />
                            Check-in Location
                          </a>
                        ) : '--'}
                        {record.checkOutLocation && (
                          <a
                            href={`https://www.google.com/maps?q=${record.checkOutLocation}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 flex items-center gap-1 hover:underline mt-2"
                          >
                            <MapPin size={16} />
                            Check-out Location
                          </a>
                        )}
                      </td>

                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          record.status === 'Present'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-orange-100 text-orange-700'
                        }`}>
                          {record.status}
                        </span>
                      </td>

                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          record.verificationStatus === 'Verified'
                            ? 'bg-green-100 text-green-700'
                            : record.verificationStatus === 'Rejected'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {record.verificationStatus || 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default Attendance
