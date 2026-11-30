const tn = 'https://tils.tn.gov.in/schemes'
const umis = 'https://umis.tn.gov.in/home'
const csss = 'https://scholarships.gov.in/public/schemeGuidelines/CSSS_GUIDLINES_07022024_updated.pdf'
const csssFaq = 'https://scholarships.gov.in/public/schemeGuidelines/FAQ_DOHE_CSSS.pdf'
const pvl = 'https://www.pib.gov.in/PressNoteDetails.aspx?ModuleId=3&NoteId=159363&lang=11&reg=6'
const csis = 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2290972&lang=1&reg=48'
const csisLoanRules = 'https://www.pib.gov.in/PressNoteDetails.aspx?ModuleId=3&NoteId=154714&lang=1&reg=1'
const loanPortal = 'https://pmvidyalaxmi.co.in/'
const checkedOn = '2026-11-30'
const rule = (source, field, operator, value, explanation) => ({ source, field, operator, value, explanation })
const gap = (source, explanation) => ({ source, operator: 'unknown', explanation })
const doc = (id, name, required = true, note) => ({ id, name, required, ...(note ? { note } : {}) })

function tamilScheme(id, title, gender) {
  const scopeSource = gender === 'female'
    ? 'https://it.tn.gov.in/sites/default/files/2025-08/it_e_pn_2025_26.pdf'
    : tn
  return {
    id, title, checkedOn, source: tn, official: umis, scope: 'Tamil Nadu', type: 'Monthly support',
    benefit: '₹1,000 per month',
    summary: 'Monthly support for students continuing into higher education after qualifying school study in Tamil Nadu.',
    window: 'Confirm current intake with your college or UMIS',
    next: 'Open UMIS or ask your college nodal officer to confirm the current process and verify your records.',
    rules: [
      rule(scopeSource, 'student', 'eq', 'yes', 'Currently enrolled as a student.'),
      rule(tn, 'gender', 'eq', gender, gender === 'female' ? 'The published pathway is for girl students.' : 'The published pathway is for boy students.'),
      rule(tn, 'schoolPath', 'in', ['government', 'aided-tamil'], 'Continuous Classes 6–12 at a Tamil Nadu government school or qualifying Tamil-medium government-aided school.'),
      rule(scopeSource, 'firstDegree', 'eq', 'yes', 'Enrolled in a qualifying higher-education course.'),
    ],
    documents: [
      doc('school', 'School study certificate for Classes 6–12'),
      doc('community', 'Community certificate'),
      doc('income', 'Income certificate'),
      doc('bank', 'Bank passbook'),
      doc('identity', 'Aadhaar card'),
      doc('admission', 'Higher-education admission proof'),
    ],
    documentsComplete: true,
    documentsNote: 'This checklist covers the items published by the Tamil Nadu Institute of Labour Studies. Confirm campus-specific instructions with your nodal officer. Keep all records with you.',
  }
}

export const catalog = [
  tamilScheme('pudhumai-penn', 'Pudhumai Penn', 'female'),
  tamilScheme('tamil-pudhalvan', 'Tamil Pudhalvan', 'male'),
  {
    id: 'pm-usp-csss', title: 'PM-USP College Scholarship', checkedOn, source: csss, official: 'https://scholarships.gov.in/All-Scholarships', scope: 'Central', type: 'Scholarship',
    benefit: '₹12,000 per year at undergraduate level for the first three years',
    summary: 'Merit-cum-means scholarship for college and university students. This check covers fresh applicants.',
    window: '2026–27 student application deadline',
    closesOn: '2026-11-30',
    next: 'Find PM-USP CSSS on the National Scholarship Portal and confirm the fresh application dates for your academic year.',
    rules: [
      rule(csss, 'student', 'eq', 'yes', 'Enrolled as a student.'),
      rule(csss, 'classRank', 'eq', 'yes', 'Above the 80th percentile in your Class 12 board and stream.'),
      rule(csss, 'csssCourse', 'eq', 'yes', 'Enrolled in a regular degree programme at a recognized institution.'),
      rule(csssFaq, 'noGap', 'eq', 'yes', 'No gap after Class 12 for a fresh application.'),
      rule(csss, 'noOtherAid', 'eq', 'yes', 'Currently receiving no other scholarship, fee waiver or reimbursement.'),
      rule(csss, 'income', 'lte', 450000, 'Annual gross family income of ₹4.5 lakh or less.'),
    ],
    documents: [
      doc('income', 'Family income certificate'),
      doc('otr', 'National Scholarship Portal One Time Registration (OTR)', true, 'Set this up only in the official portal.'),
    ],
    documentsComplete: false,
    documentsNote: 'The Ministry confirms the income certificate for fresh applicants. Review your current NSP form for the full list and any category-specific evidence.',
  },
  {
    id: 'pm-vidyalaxmi', title: 'PM-Vidyalaxmi Education Loan', checkedOn, source: pvl, official: loanPortal, scope: 'Central', type: 'Education loan',
    benefit: 'Collateral-free, guarantor-free education loan',
    summary: 'An education loan route for students admitted on merit to a listed Quality Higher Educational Institution.',
    window: 'Confirm the current process with the portal and your lender',
    next: 'Check the official institution list before completing the Common Education Loan Application Form.',
    rules: [
      rule(pvl, 'listedAdmission', 'eq', 'yes', 'Merit-based admission to a listed Quality Higher Educational Institution.'),
      gap(pvl, 'The lender checks admission records, loan terms and application details.'),
    ],
    documents: [
      doc('offer', 'Admission offer and fee structure', false, 'Confirm the lender’s requirements.'),
      doc('marks', 'Previous qualifying marksheets', false, 'Confirm the lender’s requirements.'),
    ],
    documentsComplete: false,
    documentsNote: 'Loan documents depend on the lender. A separate 3% interest subsidy has an income ceiling of ₹8 lakh and additional criteria. This loan check does not assess that subsidy.',
  },
  {
    id: 'pm-usp-csis', title: 'PM-USP Interest Subsidy', checkedOn, source: csis, official: loanPortal, scope: 'Central', type: 'Interest subsidy',
    benefit: 'Full eligible interest during the loan moratorium',
    summary: 'Interest support on a qualifying education loan for an eligible technical or professional programme in India.',
    window: 'Confirm claim timing with your lending bank',
    next: 'Confirm that your course and loan qualify with the lending bank, then follow its guidance for claiming the subsidy.',
    rules: [
      rule(csisLoanRules, 'qualifyingLoan', 'eq', 'yes', 'Qualifying IBA model education loan for an eligible technical or professional course in India.'),
      rule(csis, 'income', 'lte', 450000, 'Annual gross family income of ₹4.5 lakh or less.'),
      gap(pvl, 'The bank verifies course accreditation and checks the remaining claim conditions.'),
    ],
    documents: [],
    documentsComplete: false,
    documentsNote: 'The Ministry describes a bank-led claim process. Ask your lender for the current document list for this claim.',
  },
]
