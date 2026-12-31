
import React, { useState, useEffect } from 'react'
import {
  UserRound,
  Upload,
  FileText,
  Save,
  CheckCircle2
} from 'lucide-react'

import DashboardLayout from '../../layouts/DashboardLayout'

import {
  fetchStudentProfile,
  saveStudentProfile
} from '../../services/studentService'

const StudentProfile = () => {

  const [profile, setProfile] = useState({
    name: '',
    rollNo: '',
    email: '',
    phone: '',
    department: '',
    semester: '',
    address: '',
    skills: ''
  })

  const [cv, setCv] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Load profile from MySQL
  useEffect(() => {

    const loadProfile = async () => {
      try {
        const data = await fetchStudentProfile()

        if (data) {
          setProfile({
            name: data.name || '',
            rollNo: data.rollNo || '',
            email: data.email || '',
            phone: data.phone || '',
            department: data.department || '',
            semester: data.semester || '',
            address: data.address || '',
            skills: data.skills || ''
          })
        }

      } catch (error) {
        setError(
          error.response?.data?.message ||
          'Unable to load profile from database'
        )
      } finally {
        setLoading(false)
      }
    }

    loadProfile()

  }, [])

  // Form fields
  const fields = [
    {
      label: 'Full Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter your full name'
    },
    {
      label: 'Roll Number',
      name: 'rollNo',
      type: 'text',
      placeholder: 'Enter your roll number'
    },
    {
      label: 'Email Address',
      name: 'email',
      type: 'email',
      placeholder: 'Enter your email'
    },
    {
      label: 'Phone Number',
      name: 'phone',
      type: 'tel',
      placeholder: 'Enter your phone number'
    },
    {
      label: 'Department',
      name: 'department',
      type: 'text',
      placeholder: 'Enter department'
    },
    {
      label: 'Semester',
      name: 'semester',
      type: 'text',
      placeholder: 'Enter semester'
    }
  ]

  // Handle input changes
  const handleChange = (e) => {

    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    })

    setMessage('')
    setError('')
  }

  // Handle CV selection
  const handleCV = (e) => {

    const file = e.target.files[0]

    if (!file) return

    setError('')
    setMessage('')

    if (file.type !== 'application/pdf') {
      setError('Please select a PDF file')
      setCv(null)
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('CV size must be less than 5 MB')
      setCv(null)
      e.target.value = ''
      return
    }

    setCv(file)
  }

  // Save profile to MySQL
  const handleSave = async (e) => {

    e.preventDefault()

    setMessage('')
    setError('')
    setSaving(true)

    try {

      const response = await saveStudentProfile(profile)

      // Keep local demo data updated for existing dashboard components
      localStorage.setItem(
        'demoStudentProfile',
        JSON.stringify(profile)
      )

      setMessage(
        response.message ||
        'Profile saved successfully in database!'
      )

    } catch (error) {

      setError(
        error.response?.data?.message ||
        'Unable to save profile. Please try again.'
      )

    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardLayout>

      <div className="space-y-6">

        {/* Page Heading */}
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            My Profile
          </h1>

          <p className="text-gray-500 mt-2">
            Manage your personal information and CV
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <p className="text-blue-600 font-medium">
            Loading profile from database...
          </p>
        )}

        {/* Profile Header */}
        <div className="bg-white rounded-xl p-6 shadow-sm flex items-center gap-5">

          <div className="w-20 h-20 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center">
            <UserRound size={40} />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              {profile.name || 'Student Name'}
            </h2>

            <p className="text-gray-500 mt-1">
              {profile.rollNo || 'Roll Number'}
            </p>

            <p className="text-sm text-blue-600 mt-1">
              {profile.department}
            </p>
          </div>

        </div>

        {/* Profile Form */}
        <form onSubmit={handleSave} className="space-y-6">

          {/* Personal Information */}
          <div className="bg-white rounded-xl p-6 shadow-sm">

            <h2 className="text-xl font-bold text-slate-800 mb-6">
              Personal Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {fields.map((field) => (
                <div key={field.name}>

                  <label
                    htmlFor={field.name}
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    {field.label}
                  </label>

                  <input
                    id={field.name}
                    type={field.type}
                    name={field.name}
                    value={profile[field.name]}
                    placeholder={field.placeholder}
                    onChange={handleChange}
                    required
                    disabled={loading || saving}
                    className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                  />

                </div>
              ))}

              {/* Address */}
              <div className="md:col-span-2">

                <label
                  htmlFor="address"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Address
                </label>

                <textarea
                  id="address"
                  name="address"
                  value={profile.address}
                  onChange={handleChange}
                  placeholder="Enter your address"
                  rows={3}
                  disabled={loading || saving}
                  className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                />

              </div>

              {/* Skills */}
              <div className="md:col-span-2">

                <label
                  htmlFor="skills"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Technical Skills
                </label>

                <textarea
                  id="skills"
                  name="skills"
                  value={profile.skills}
                  onChange={handleChange}
                  placeholder="React, Python, JavaScript, AWS..."
                  rows={3}
                  disabled={loading || saving}
                  className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                />

              </div>

            </div>

          </div>

          {/* CV Upload Section */}
          <div className="bg-white rounded-xl p-6 shadow-sm">

            <h2 className="text-xl font-bold text-slate-800">
              Curriculum Vitae (CV)
            </h2>

            <p className="text-sm text-gray-500 mt-2 mb-5">
              Select your CV in PDF format
            </p>

            <label className="border-2 border-dashed border-blue-300 bg-blue-50 rounded-xl p-10 flex flex-col items-center cursor-pointer hover:bg-blue-100 transition">

              <Upload
                size={40}
                className="text-blue-600"
              />

              <p className="font-semibold text-blue-700 mt-4">
                Click to select your CV
              </p>

              <p className="text-sm text-gray-500 mt-2">
                PDF only - Maximum 5 MB
              </p>

              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleCV}
                className="hidden"
              />

            </label>

            {cv && (
              <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">

                <FileText
                  size={25}
                  className="text-green-600"
                />

                <div>

                  <p className="font-medium text-green-700">
                    {cv.name}
                  </p>

                  <p className="text-xs text-green-600">
                    File selected - AWS S3 upload pending
                  </p>

                </div>

              </div>
            )}

          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 text-red-700 rounded-lg p-4">
              {error}
            </div>
          )}

          {/* Success Message */}
          {message && (
            <div className="bg-green-50 text-green-700 rounded-lg p-4 flex items-center gap-3">

              <CheckCircle2 size={22} />

              {message}

            </div>
          )}

          {/* Save Button */}
          <button
            type="submit"
            disabled={loading || saving}
            className="bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-semibold cursor-pointer"
          >

            <Save size={20} />

            {saving ? 'Saving...' : 'Save Profile'}

          </button>

        </form>

      </div>

    </DashboardLayout>
  )
}

export default StudentProfile
