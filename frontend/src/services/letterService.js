
import { jsPDF } from 'jspdf'

const createRecommendationLetter = (request, profile) => {
  if (request.status !== 'Approved') {
    throw new Error('Only approved requests can generate letters')
  }

  if (!profile.name || !profile.rollNo) {
    throw new Error('Student profile is incomplete')
  }

  const doc = new jsPDF()

  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()

  const margin = 20
  const contentWidth = pageWidth - margin * 2

  const approvedDate = new Date(
    request.reviewedAt || Date.now()
  )

  const reference = `UET/INT/${approvedDate.getFullYear()}/${String(
    request.id
  ).slice(0, 8).toUpperCase()}`

  const date = approvedDate.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  })

  // University Header
  doc.setTextColor(16, 36, 73)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(15)

  doc.text(
    'UNIVERSITY OF ENGINEERING & TECHNOLOGY',
    pageWidth / 2,
    23,
    { align: 'center' }
  )

  doc.text('MARDAN', pageWidth / 2, 31, {
    align: 'center'
  })

  doc.setFontSize(12)

  doc.text(
    `Department of ${profile.department || 'Computer Science'}`,
    pageWidth / 2,
    40,
    { align: 'center' }
  )

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)

  doc.text(
    'University Internship Management System',
    pageWidth / 2,
    47,
    { align: 'center' }
  )

  // Header Line
  doc.setDrawColor(16, 36, 73)
  doc.setLineWidth(0.8)
  doc.line(margin, 53, pageWidth - margin, 53)

  // Reference and Date
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(10)

  doc.text(`Ref: ${reference}`, margin, 63)

  doc.text(
    `Date: ${date}`,
    pageWidth - margin,
    63,
    { align: 'right' }
  )

  // Letter Title
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)

  doc.text(
    'RECOMMENDATION LETTER',
    pageWidth / 2,
    81,
    { align: 'center' }
  )

  // Letter Body
  let y = 96

  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')

  doc.text('To Whom It May Concern,', margin, y)

  y += 12

  doc.setFont('helvetica', 'normal')

  const paragraphs = [
    `This is to recommend ${profile.name}, Roll No. ${profile.rollNo}, a student of the Department of ${profile.department || 'Computer Science'} at the University of Engineering & Technology Mardan, for an internship opportunity.`,

    `The student has requested an internship as ${request.position} at ${request.company}, from ${request.startDate} to ${request.endDate}, to gain practical industry experience and enhance professional skills.`,

    'We recommend the student for consideration for the above-mentioned internship opportunity. The internship is intended to support academic learning and professional development.',

    'We appreciate your consideration of this recommendation.'
  ]

  const addFooter = () => {
    doc.setDrawColor(180, 180, 180)

    doc.line(
      margin,
      pageHeight - 25,
      pageWidth - margin,
      pageHeight - 25
    )

    doc.setFontSize(9)
    doc.setTextColor(100, 100, 100)

    doc.text(
      'DEMO DOCUMENT - Subject to official university authorization.',
      pageWidth / 2,
      pageHeight - 17,
      { align: 'center' }
    )
  }

  const ensureSpace = (height) => {
    if (y + height > pageHeight - 35) {
      addFooter()
      doc.addPage()

      y = margin

      doc.setFontSize(11)
      doc.setTextColor(0, 0, 0)
      doc.setFont('helvetica', 'normal')
    }
  }

  paragraphs.forEach((paragraph) => {
    const lines = doc.splitTextToSize(
      paragraph,
      contentWidth
    )

    lines.forEach((line) => {
      ensureSpace(6)
      doc.text(line, margin, y)
      y += 6
    })

    y += 6
  })

  // Signature Section
  ensureSpace(48)

  doc.text('Sincerely,', margin, y)

  y += 20

  doc.line(margin, y, margin + 65, y)

  y += 7

  doc.setFont('helvetica', 'bold')
  doc.text('Faculty Supervisor', margin, y)

  y += 6

  doc.setFont('helvetica', 'normal')

  doc.text(
    'University of Engineering & Technology Mardan',
    margin,
    y
  )

  // Footer
  addFooter()

  const safeName = profile.name.replace(
    /[^a-zA-Z0-9_-]/g,
    '_'
  )

  const fileName = `Recommendation_Letter_${safeName}_${String(
    request.id
  ).slice(0, 8)}.pdf`

  return { doc, fileName }
}

// Generate and download PDF
export const generateRecommendationLetter = (
  request,
  profile
) => {
  const { doc, fileName } = createRecommendationLetter(
    request,
    profile
  )

  doc.save(fileName)

  return fileName
}

// Generate PDF data for company submission
export const getRecommendationLetterFile = (
  request,
  profile
) => {
  const { doc, fileName } = createRecommendationLetter(
    request,
    profile
  )

  return {
    fileName,
    fileData: doc.output('datauristring')
  }
}
