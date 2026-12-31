
import React, { useState } from 'react'
import { FileText, Download, Building2 } from 'lucide-react'
import { jsPDF } from 'jspdf'
import { saveCompanyOfferLetter } from '../../services/companyService'

const getLoggedInCompany = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}')
  } catch {
    return {}
  }
}

const GenerateOfferLetter = () => {
  const company = getLoggedInCompany()

  const [form, setForm] = useState({
    companyName: company?.name || '',
    companyAddress: '',
    studentName: '',
    studentEmail: '',
    rollNo: '',
    position: '',
    supervisor: '',
    supervisorEmail: '',
    startDate: '',
    endDate: '',
    stipend: '',
    internshipType: 'On-site'
  })

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((previous) => ({
      ...previous,
      [name]: value
    }))

    setMessage('')
    setError('')
  }

  const handleGenerate = async (e) => {
    e.preventDefault()

    setMessage('')
    setError('')

    if (new Date(form.endDate) <= new Date(form.startDate)) {
      setError('End date must be after start date.')
      return
    }

    if (!form.companyName.trim() || !form.studentEmail.trim()) {
      setError('Company name and student email are required.')
      return
    }

    if (form.stipend && Number(form.stipend) < 0) {
      setError('Stipend cannot be negative.')
      return
    }

    setLoading(true)

    try {
      const doc = new jsPDF()

      doc.setFillColor(30, 58, 138)
      doc.rect(0, 0, 210, 42, 'F')

      doc.setTextColor(255, 255, 255)
      doc.setFontSize(20)
      doc.setFont('helvetica', 'bold')
      doc.text(form.companyName, 105, 17, { align: 'center' })

      doc.setFontSize(11)
      doc.setFont('helvetica', 'normal')
      doc.text(form.companyAddress, 105, 27, {
        align: 'center',
        maxWidth: 175
      })

      doc.setFontSize(18)
      doc.setTextColor(30, 58, 138)
      doc.setFont('helvetica', 'bold')
      doc.text('INTERNSHIP OFFER LETTER', 105, 58, {
        align: 'center'
      })

      doc.setTextColor(50, 50, 50)
      doc.setFontSize(11)
      doc.setFont('helvetica', 'normal')

      const today = new Date().toLocaleDateString()

      doc.text(`Date: ${today}`, 20, 75)
      doc.text(`Dear ${form.studentName},`, 20, 91)

      const paragraph =
        `We are pleased to offer you an internship position as ${form.position} at ${form.companyName}. We appreciate your interest and look forward to having you as part of our team.`

      const paragraphLines = doc.splitTextToSize(paragraph, 170)
      doc.text(paragraphLines, 20, 103)

      let y = 103 + paragraphLines.length * 7 + 10

      const details = [
        `Student Name: ${form.studentName}`,
        `Registration Number: ${form.rollNo}`,
        `Email: ${form.studentEmail}`,
        `Position: ${form.position}`,
        `Internship Type: ${form.internshipType}`,
        `Start Date: ${form.startDate}`,
        `End Date: ${form.endDate}`,
        `Supervisor: ${form.supervisor}`,
        `Supervisor Email: ${form.supervisorEmail}`,
        `Stipend: ${form.stipend ? `PKR ${form.stipend}` : 'Not specified'}`
      ]

      details.forEach((detail) => {
        doc.text(detail, 20, y)
        y += 8
      })

      y += 8

      const closing =
        'During this internship, you will be expected to follow company policies, complete assigned tasks, and maintain professional conduct.'

      const closingLines = doc.splitTextToSize(closing, 170)
      doc.text(closingLines, 20, y)

      y += closingLines.length * 7 + 15

      doc.text('Sincerely,', 20, y)
      doc.setFont('helvetica', 'bold')
      doc.text(form.supervisor, 20, y + 12)

      doc.setFont('helvetica', 'normal')
      doc.text('Internship Supervisor', 20, y + 19)
      doc.text(form.companyName, 20, y + 26)

      const fileName =
        `Offer_Letter_${form.studentName.trim().replace(/\s+/g, '_')}.pdf`

      // Convert generated PDF into Base64
      const pdfData = doc.output('datauristring')
      const fileData = pdfData.split(',')[1]

      // Save PDF and details in MySQL
      const response = await saveCompanyOfferLetter({
        ...form,
        stipend: form.stipend ? Number(form.stipend) : 0,
        fileName,
        fileData
      })

      if (!response.success) {
        throw new Error(response.message || 'Unable to save offer letter')
      }

      // Download PDF after successful database save
      doc.save(fileName)

      setMessage(
        'Offer Letter generated, saved in database and submitted to student successfully!'
      )

    } catch (err) {
      console.error('Offer Letter Error:', err)

      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to generate and save offer letter.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
            <FileText size={26} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Generate Offer Letter
            </h1>
            <p className="text-sm text-slate-500">
              Create an official internship offer letter for a student.
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleGenerate}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-slate-800">
          <Building2 size={20} />
          Company Information
        </h2>

        <div className="grid gap-5 md:grid-cols-2">
          <Field
            label="Company Name"
            name="companyName"
            value={form.companyName}
            onChange={handleChange}
            placeholder="Enter company name"
          />

          <Field
            label="Company Address"
            name="companyAddress"
            value={form.companyAddress}
            onChange={handleChange}
            placeholder="Enter company address"
          />
        </div>

        <h2 className="mb-5 mt-8 text-lg font-semibold text-slate-800">
          Student Information
        </h2>

        <div className="grid gap-5 md:grid-cols-2">
          <Field
            label="Student Name"
            name="studentName"
            value={form.studentName}
            onChange={handleChange}
          />

          <Field
            label="Registration Number"
            name="rollNo"
            value={form.rollNo}
            onChange={handleChange}
          />

          <Field
            label="Student Email"
            name="studentEmail"
            type="email"
            value={form.studentEmail}
            onChange={handleChange}
            placeholder="Enter registered student email"
          />
        </div>

        <h2 className="mb-5 mt-8 text-lg font-semibold text-slate-800">
          Internship Details
        </h2>

        <div className="grid gap-5 md:grid-cols-2">
          <Field
            label="Internship Position"
            name="position"
            value={form.position}
            onChange={handleChange}
            placeholder="e.g. Web Developer Intern"
          />

          <Field
            label="Internship Type"
            name="internshipType"
            value={form.internshipType}
            onChange={handleChange}
            options={[
              { value: 'On-site', label: 'On-site' },
              { value: 'Remote', label: 'Remote' },
              { value: 'Hybrid', label: 'Hybrid' }
            ]}
          />

          <Field
            label="Start Date"
            name="startDate"
            type="date"
            value={form.startDate}
            onChange={handleChange}
          />

          <Field
            label="End Date"
            name="endDate"
            type="date"
            value={form.endDate}
            onChange={handleChange}
          />

          <Field
            label="Stipend in PKR (Optional)"
            name="stipend"
            type="number"
            value={form.stipend}
            onChange={handleChange}
            placeholder="e.g. 15000"
          />
        </div>

        <h2 className="mb-5 mt-8 text-lg font-semibold text-slate-800">
          Supervisor Information
        </h2>

        <div className="grid gap-5 md:grid-cols-2">
          <Field
            label="Supervisor Name"
            name="supervisor"
            value={form.supervisor}
            onChange={handleChange}
            placeholder="Enter supervisor name"
          />

          <Field
            label="Supervisor Email"
            name="supervisorEmail"
            type="email"
            value={form.supervisorEmail}
            onChange={handleChange}
            placeholder="Enter supervisor email"
          />
        </div>

        {error && (
          <div className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mt-6 rounded-lg bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        <div className="mt-8 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Download size={19} />
            {loading ? 'Saving Offer Letter...' : 'Generate PDF Offer Letter'}
          </button>
        </div>
      </form>
    </div>
  )
}

const Field = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = 'text',
  options
}) => {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      {options ? (
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          required
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={name}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          min={type === 'number' ? '0' : undefined}
          required={type !== 'number'}
          className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      )}
    </div>
  )
}

export default GenerateOfferLetter
