
import React, { useState } from 'react'
import { jsPDF } from 'jspdf'
import {
  Award,
  Download,
  CheckCircle2,
  FileText
} from 'lucide-react'

const CompletionCertificate = () => {

  const initialForm = {
    companyName: '',
    companyAddress: '',
    studentName: '',
    rollNo: '',
    position: '',
    startDate: '',
    endDate: '',
    completionDate: '',
    supervisor: '',
    performance: 'Excellent',
    remarks: ''
  }

  const [form, setForm] = useState(initialForm)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })

    setMessage('')
    setError('')
  }

  const handleGenerate = (e) => {
    e.preventDefault()

    if (form.endDate < form.startDate) {
      setError('Internship end date cannot be before start date.')
      return
    }

    if (form.completionDate < form.startDate) {
      setError('Completion date cannot be before internship start date.')
      return
    }

    if (form.completionDate < form.endDate) {
      setError('Completion date cannot be before internship end date.')
      return
    }

    try {
      const certificateId = crypto.randomUUID()

      const doc = new jsPDF('landscape', 'mm', 'a4')

      const pageWidth = doc.internal.pageSize.getWidth()
      const pageHeight = doc.internal.pageSize.getHeight()

      // Certificate Border
      doc.setDrawColor(25, 55, 95)
      doc.setLineWidth(2)
      doc.rect(8, 8, pageWidth - 16, pageHeight - 16)

      doc.setDrawColor(190, 155, 75)
      doc.setLineWidth(0.7)
      doc.rect(12, 12, pageWidth - 24, pageHeight - 24)

      // Company Heading
      doc.setTextColor(25, 55, 95)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(22)

      doc.text(
        form.companyName,
        pageWidth / 2,
        32,
        { align: 'center' }
      )

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(100, 100, 100)

      doc.text(
        form.companyAddress || '',
        pageWidth / 2,
        40,
        { align: 'center' }
      )

      // Certificate Title
      doc.setTextColor(180, 140, 45)
      doc.setFont('times', 'bold')
      doc.setFontSize(32)

      doc.text(
        'CERTIFICATE OF COMPLETION',
        pageWidth / 2,
        65,
        { align: 'center' }
      )

      doc.setTextColor(70, 70, 70)
      doc.setFont('times', 'italic')
      doc.setFontSize(16)

      doc.text(
        'This certificate is proudly presented to',
        pageWidth / 2,
        82,
        { align: 'center' }
      )

      // Student Name
      doc.setTextColor(25, 55, 95)
      doc.setFont('times', 'bold')
      doc.setFontSize(28)

      doc.text(
        form.studentName,
        pageWidth / 2,
        101,
        { align: 'center' }
      )

      doc.setDrawColor(190, 155, 75)
      doc.setLineWidth(0.5)
      doc.line(65, 106, pageWidth - 65, 106)

      // Certificate Description
      doc.setTextColor(65, 65, 65)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(13)

      const description = [
        `Roll Number: ${form.rollNo}`,
        `for successfully completing an internship as`,
        `${form.position}`,
        `from ${form.startDate} to ${form.endDate}.`,
        `The internship was completed on ${form.completionDate}.`
      ]

      let yPosition = 120

      description.forEach((line) => {
        doc.text(
          line,
          pageWidth / 2,
          yPosition,
          { align: 'center' }
        )

        yPosition += 8
      })

      doc.setFont('helvetica', 'bold')
      doc.text(
        `Performance: ${form.performance}`,
        pageWidth / 2,
        164,
        { align: 'center' }
      )

      if (form.remarks.trim()) {
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(10)

        const remarksLines = doc.splitTextToSize(
          `Remarks: ${form.remarks}`,
          220
        )

        doc.text(
          remarksLines,
          pageWidth / 2,
          174,
          { align: 'center' }
        )
      }

      // Supervisor Signature
      doc.setDrawColor(80, 80, 80)
      doc.line(35, 190, 100, 190)

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.text(form.supervisor, 67.5, 196, { align: 'center' })

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.text('Authorized Supervisor', 67.5, 202, { align: 'center' })

      // Certificate ID
      doc.setFontSize(8)
      doc.setTextColor(120, 120, 120)

      doc.text(
        `Certificate ID: ${certificateId}`,
        pageWidth - 18,
        pageHeight - 14,
        { align: 'right' }
      )

      const safeName = form.studentName.replace(
        /[^a-z0-9]/gi,
        '_'
      )

      const fileName = `Completion_Certificate_${safeName}.pdf`

      // Save certificate record
      const existingCertificates = JSON.parse(
        localStorage.getItem('companyCompletionCertificates') || '[]'
      )

      const certificateRecord = {
        id: certificateId,
        ...form,
        fileName,
        generatedAt: new Date().toISOString()
      }

      localStorage.setItem(
        'companyCompletionCertificates',
        JSON.stringify([
          certificateRecord,
          ...existingCertificates
        ])
      )

      // Download PDF
      doc.save(fileName)

      setMessage('Completion certificate generated and downloaded successfully!')
      setError('')

    } catch (err) {
      setError(
        err.message || 'Unable to generate completion certificate.'
      )
    }
  }

  const inputStyle =
    'w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500'

  return (
    <div className="space-y-6">

      {/* Heading */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Completion Certificate
        </h1>

        <p className="text-gray-500 mt-2">
          Generate an official internship completion certificate for students.
        </p>
      </div>

      {/* Information */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 flex gap-4">
        <div className="bg-blue-100 text-blue-700 p-3 rounded-lg h-fit">
          <Award size={26} />
        </div>

        <div>
          <h2 className="font-semibold text-blue-900">
            Certificate Generator
          </h2>

          <p className="text-sm text-blue-800 mt-1">
            Enter the student's internship details to generate a
            professional PDF completion certificate.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl shadow-sm p-6">

        <div className="flex items-center gap-3 mb-6">
          <FileText className="text-blue-700" size={25} />

          <h2 className="text-xl font-bold text-slate-800">
            Certificate Information
          </h2>
        </div>

        <form onSubmit={handleGenerate} className="space-y-6">

          {/* Company Details */}
          <div>
            <h3 className="font-semibold text-slate-700 mb-4">
              Company Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <div>
                <label className="block text-sm font-medium mb-2">
                  Company Name
                </label>

                <input
                  name="companyName"
                  value={form.companyName}
                  onChange={handleChange}
                  placeholder="Enter company name"
                  required
                  className={inputStyle}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Company Address
                </label>

                <input
                  name="companyAddress"
                  value={form.companyAddress}
                  onChange={handleChange}
                  placeholder="Enter company address"
                  className={inputStyle}
                />
              </div>

            </div>
          </div>

          <hr className="border-gray-200" />

          {/* Student Details */}
          <div>
            <h3 className="font-semibold text-slate-700 mb-4">
              Student Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <div>
                <label className="block text-sm font-medium mb-2">
                  Student Name
                </label>

                <input
                  name="studentName"
                  value={form.studentName}
                  onChange={handleChange}
                  placeholder="Enter student name"
                  required
                  className={inputStyle}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Roll Number
                </label>

                <input
                  name="rollNo"
                  value={form.rollNo}
                  onChange={handleChange}
                  placeholder="Enter roll number"
                  required
                  className={inputStyle}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Internship Position
                </label>

                <input
                  name="position"
                  value={form.position}
                  onChange={handleChange}
                  placeholder="e.g. Web Developer Intern"
                  required
                  className={inputStyle}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Supervisor Name
                </label>

                <input
                  name="supervisor"
                  value={form.supervisor}
                  onChange={handleChange}
                  placeholder="Enter supervisor name"
                  required
                  className={inputStyle}
                />
              </div>

            </div>
          </div>

          <hr className="border-gray-200" />

          {/* Internship Dates */}
          <div>
            <h3 className="font-semibold text-slate-700 mb-4">
              Internship Duration
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

              <div>
                <label className="block text-sm font-medium mb-2">
                  Start Date
                </label>

                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  required
                  className={inputStyle}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  End Date
                </label>

                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleChange}
                  min={form.startDate || undefined}
                  required
                  className={inputStyle}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Completion Date
                </label>

                <input
                  type="date"
                  name="completionDate"
                  value={form.completionDate}
                  onChange={handleChange}
                  min={form.startDate || undefined}
                  required
                  className={inputStyle}
                />
              </div>

            </div>
          </div>

          <hr className="border-gray-200" />

          {/* Performance */}
          <div>
            <h3 className="font-semibold text-slate-700 mb-4">
              Performance Evaluation
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <div>
                <label className="block text-sm font-medium mb-2">
                  Overall Performance
                </label>

                <select
                  name="performance"
                  value={form.performance}
                  onChange={handleChange}
                  className={inputStyle}
                >
                  <option value="Excellent">Excellent</option>
                  <option value="Very Good">Very Good</option>
                  <option value="Good">Good</option>
                  <option value="Satisfactory">Satisfactory</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Remarks
                </label>

                <input
                  name="remarks"
                  value={form.remarks}
                  onChange={handleChange}
                  placeholder="Optional performance remarks"
                  className={inputStyle}
                />
              </div>

            </div>
          </div>

          {/* Messages */}
          {message && (
            <div className="bg-green-50 text-green-700 p-4 rounded-lg flex gap-2 items-center">
              <CheckCircle2 size={20} />
              {message}
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-lg">
              {error}
            </div>
          )}

          {/* Generate Button */}
          <button
            type="submit"
            className="bg-blue-700 hover:bg-blue-800 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-semibold cursor-pointer"
          >
            <Download size={19} />
            Generate & Download Certificate
          </button>

        </form>

      </div>

    </div>
  )
}

export default CompletionCertificate
