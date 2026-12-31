import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  GraduationCap,
  UserRound,
  Mail,
  Lock,
  Users,
  CheckCircle2
} from 'lucide-react'

import { registerUser } from '../services/authService'

const Register = () => {
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('student')

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const response = await registerUser({
        name,
        email,
        password,
        role
      })

      if (response.success) {
        setSuccess('Account created successfully! Redirecting to login...')

        setTimeout(() => {
          navigate('/')
        }, 1500)
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Registration failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const features = [
    'Manage internship applications',
    'Track daily attendance',
    'Submit weekly internship reports',
    'Connect students and supervisors'
  ]

  return (
    <div className="min-h-screen grid md:grid-cols-2">

      {/* Left Section */}

      <div className="bg-[#102449] text-white flex flex-col justify-center p-10 lg:p-20">

        <GraduationCap size={65} className="text-blue-300 mb-6" />

        <h1 className="text-4xl lg:text-5xl font-bold leading-tight">
          Internship Management System
        </h1>

        <p className="text-blue-200 mt-5 text-lg">
          University of Engineering & Technology Mardan
        </p>

        <div className="mt-10 space-y-5">
          {features.map((feature) => (
            <div key={feature} className="flex items-center gap-3">
              <CheckCircle2 size={22} className="text-blue-300 shrink-0" />
              <span>{feature}</span>
            </div>
          ))}
        </div>

        <p className="mt-16 text-sm text-blue-300">
          UET Mardan | Internship Portal
        </p>

      </div>

      {/* Right Section */}

      <div className="bg-slate-50 flex items-center justify-center p-6">

        <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg">

          <h2 className="text-3xl font-bold text-[#102449]">
            Create Account
          </h2>

          <p className="text-gray-500 mt-2 mb-8">
            Register for your internship portal
          </p>

          <form onSubmit={handleRegister} className="space-y-5">

            {/* Name */}

            <div>
              <label className="block font-medium text-gray-700 mb-2">
                Full Name / Company Name
              </label>

              <div className="relative">
                <UserRound
                  size={19}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-lg p-3 pl-10 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Email */}

            <div>
              <label className="block font-medium text-gray-700 mb-2">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-lg p-3 pl-10 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Password */}

            <div>
              <label className="block font-medium text-gray-700 mb-2">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={19}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <input
                  type="password"
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  required
                  className="w-full border border-gray-300 rounded-lg p-3 pl-10 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Role */}

            <div>
              <label className="block font-medium text-gray-700 mb-2">
                Select Role
              </label>

              <div className="relative">
                <Users
                  size={19}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-3 pl-10 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                  <option value="company">Company</option>
                  <option value="admin" disabled>
                    Admin (Restricted)
                  </option>
                </select>
              </div>
            </div>

            {/* Error */}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Success */}

            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg text-sm">
                {success}
              </div>
            )}

            {/* Register Button */}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white py-3 rounded-lg font-semibold transition cursor-pointer"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>

          </form>

          {/* Login Link */}

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}
            <Link
              to="/"
              className="text-blue-700 font-semibold hover:underline"
            >
              Sign In
            </Link>
          </p>

        </div>
      </div>
    </div>
  )
}

export default Register