import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Users,
  CheckCircle2
} from 'lucide-react'

import { loginUser } from '../services/authService'

const Login = () => {
  const navigate = useNavigate()

  const [role, setRole] = useState('student')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()

    setError('')
    setLoading(true)

    try {
      const response = await loginUser({
        email,
        password,
        role
      })

      if (response.success) {
        navigate(`/${response.user.role}/dashboard`)
      }

    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to connect to the server. Please try again.'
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
            Welcome Back
          </h2>

          <p className="text-gray-500 mt-2 mb-8">
            Sign in to your internship portal
          </p>

          <form onSubmit={handleLogin} className="space-y-5">

            {/* Role Selection */}

            <div>
              <label
                htmlFor="role"
                className="block font-medium text-gray-700 mb-2"
              >
                Select Role
              </label>

              <div className="relative">
                <Users
                  size={19}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-3 pl-10 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                  <option value="company">Company</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            {/* Email */}

            <div>
              <label
                htmlFor="email"
                className="block font-medium text-gray-700 mb-2"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <input
                  id="email"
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
              <label
                htmlFor="password"
                className="block font-medium text-gray-700 mb-2"
              >
                Password
              </label>

              <div className="relative">
                <Lock
                  size={19}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-lg p-3 pl-10 pr-10 outline-none focus:ring-2 focus:ring-blue-500"
                />

                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-gray-400 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Sign In Button */}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white py-3 rounded-lg font-semibold transition cursor-pointer"
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>

          </form>

          {/* Register Link */}

          <p className="text-center text-sm text-gray-500 mt-6">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="text-blue-700 font-semibold hover:underline"
            >
              Register
            </Link>
          </p>

          <p className="text-center text-sm text-gray-400 mt-4">
            University Internship Portal
          </p>

        </div>
      </div>
    </div>
  )
}

export default Login