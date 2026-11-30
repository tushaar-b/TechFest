const nsp = 'https://scholarships.gov.in/Students'
const nspDates = 'https://scholarships.gov.in/All-Scholarships'
const pragatiDegree = 'https://scholarships.gov.in/public/schemeGuidelines/AICTE/AICTE_2010_G.pdf'
const pragatiDiploma = 'https://scholarships.gov.in/public/schemeGuidelines/AICTE/AICTE_2011_G.pdf'
const pragatiDocs = 'https://scholarships.gov.in/public/schemeGuidelines/AICTE/AICTE_2010_F.pdf'
const sakshamDegree = 'https://scholarships.gov.in/public/schemeGuidelines/AICTE/AICTE_2012_G.pdf'
const sakshamDiploma = 'https://scholarships.gov.in/public/schemeGuidelines/AICTE/AICTE_2013_G.pdf'
const sakshamDocs = 'https://scholarships.gov.in/public/schemeGuidelines/AICTE/AICTE_2012_F.pdf'
const swanath = 'https://scholarships.gov.in/public/schemeGuidelines/AICTE/AICTE_3039_G.pdf'
const swanathDiploma = 'https://scholarships.gov.in/public/schemeGuidelines/AICTE/AICTE_3038_G.pdf'
const pgGuidelines = 'https://scholarships.gov.in/public/schemeGuidelines/Guidelines_NATIONAL_SCHOLARSHIP_FOR_POSTGRADUATE_STUDIES_UGC_2324.pdf'
const pgFaq = 'https://scholarships.gov.in/public/FAQ/FAQ_NSPG.pdf'
const yasasvi = 'https://scholarships.gov.in/public/schemeGuidelines/ApprovedmodifieddraftofTopClassCollege.pdf'
const nmmss = 'https://scholarships.gov.in/public/schemeGuidelines/NMMSSGuidelines.pdf'
const police = 'https://scholarships.gov.in/public/schemeGuidelines/warb/PMSS_Guidelines_1197_3001-2023-24.pdf'
const policeFaq = 'https://scholarships.gov.in/public/FAQ/FAQonPMSSS.pdf'
const natsPortal = 'https://nats.education.gov.in/student_register.php'
const natsOverview = 'https://boatwr.education.gov.in/en/students/'
const natsFaq = 'https://boatwr.education.gov.in/en/faq-students/'

const education = 'Education and scholarships'
const employment = 'Employment and skills'
const nspNovemberDeadline = 'NSP listed 30 November 2026 as the 2026–27 student deadline. Check the portal for extensions and institution verification dates.'
const nspSource = { url: nspDates, label: 'National Scholarship Portal scheme calendar' }

const proof = (id, name, required = true, note) => ({ id, name, required, ...(note ? { note } : {}) })
const rule = (source, field, operator, value, explanation) => ({ field, operator, value, explanation, source })
const gap = (source, explanation) => ({ operator: 'unknown', explanation, source })
const student = source => rule(source, 'student', 'eq', 'yes', 'The applicant must be an enrolled student.')
const techCourse = source => rule(source, 'education', 'in', ['degree', 'diploma'], 'The applicant must be pursuing a qualifying technical degree or diploma.')
const income8 = source => rule(source, 'income', 'lte', 800000, 'Annual family income from all sources is at most ₹8 lakh.')

function record(data) {
  return {
    scope: 'Central',
    states: ['all'],
    checkedOn: '2026-11-30',
    completeness: { status: 'verified', gaps: [] },
    ...data,
  }
}

function scholarship(data) {
  return record({
    category: education,
    type: 'Scholarship',
    official: nsp,
    window: nspNovemberDeadline,
    closesOn: '2026-11-30',
    ...data,
    sources: [...data.sources, nspSource],
  })
}

const aicteDocs = source => [
  proof('ssc', 'Class 10 or SSC certificate and marksheet'),
  {
    ...proof('hsc', 'Class 12 or HSC certificate and marksheet', false, 'For the degree route'),
    when: rule(source, 'education', 'eq', 'degree', 'The AICTE FAQ lists a Class 12 certificate and marksheet for the degree route.'),
  },
  proof('iti', 'ITI certificate and marksheet', false, 'For diploma lateral entry'),
  proof('diploma', 'Diploma certificate and marksheet', false, 'For degree lateral entry'),
  proof('category', 'Category certificate', false, 'Where applicable'),
  proof('bonafide', 'Study or bonafide certificate in the prescribed format'),
  proof('income', 'Current-year family income certificate from a competent authority'),
  proof('promotion', 'Promotion certificate in the prescribed format', false, 'For renewal'),
]

export const schemes = [
  scholarship({
    id: 'aicte-pragati',
    title: 'AICTE Pragati Scholarship Scheme for Girl Students',
    summary: 'Scholarship for girls in qualifying technical degree and diploma courses.',
    description: 'The All India Council for Technical Education supports eligible girl students admitted to AICTE-approved technical programmes. The degree and diploma routes have separate National Scholarship Portal entries under the same scheme. Selection uses merit and the published allocation rules.',
    subcategory: 'Technical education scholarships',
    beneficiaries: ['Girl students in AICTE-approved technical degree or diploma courses'],
    benefit: '₹50,000 per year for eligible years of study, within the course-specific duration limit.',
    next: 'Open the National Scholarship Portal and apply under the Pragati degree or diploma entry that matches your course. Ask the institute to verify the application before the published verification deadline.',
    requirements: { age: null, income: 'Annual family income from all sources up to ₹8 lakh.', education: 'First year or second year via lateral entry in an AICTE-approved degree or diploma course.', occupation: 'Enrolled student.' },
    sources: [{ url: pragatiDegree, label: 'AICTE degree guidelines' }, { url: pragatiDiploma, label: 'AICTE diploma guidelines' }, { url: pragatiDocs, label: 'AICTE application and document FAQ' }],
    documents: [...aicteDocs(pragatiDocs), proof('parent-declaration', 'Parent declaration in the prescribed form')],
    documentsComplete: true,
    rules: [
      student(pragatiDegree),
      rule(pragatiDegree, 'gender', 'eq', 'female', 'This AICTE scheme is for girl students.'),
      techCourse(pragatiDegree),
      income8(pragatiDegree),
      gap(pragatiDegree, 'Confirm the approved course, qualifying examination gap, entry route and rule on concurrent financial assistance. No more than two girls per family may receive the scholarship.'),
    ],
  }),
  scholarship({
    id: 'aicte-saksham',
    title: 'AICTE Saksham Scholarship Scheme for Specially Abled Students',
    summary: 'Scholarship for students with qualifying disabilities in technical education.',
    description: 'The All India Council for Technical Education supports eligible students with a disability of at least 40% who join AICTE-approved degree or diploma courses. The National Scholarship Portal lists the two routes separately.',
    subcategory: 'Technical education scholarships',
    beneficiaries: ['Technical degree or diploma students with at least 40% disability'],
    benefit: '₹50,000 per year for eligible years of study, within the course-specific duration limit.',
    next: 'Choose the Saksham degree or diploma entry on the National Scholarship Portal. Submit the evidence requested there and follow up with your institution for verification.',
    requirements: { age: null, income: 'Annual family income from all sources up to ₹8 lakh.', education: 'First year or second year via lateral entry in an AICTE-approved degree or diploma programme.', occupation: 'Enrolled student.' },
    sources: [{ url: sakshamDegree, label: 'AICTE degree guidelines' }, { url: sakshamDiploma, label: 'AICTE diploma guidelines' }, { url: sakshamDocs, label: 'AICTE application and document FAQ' }],
    documents: [...aicteDocs(sakshamDocs), proof('disability', 'Disability certificate showing at least 40% disability', true, 'From a competent authority')],
    documentsComplete: true,
    rules: [
      student(sakshamDegree),
      techCourse(sakshamDegree),
      income8(sakshamDegree),
      rule(sakshamDegree, 'disability', 'eq', 'yes', 'The scholarship requires a disability. AICTE sets the minimum at 40%.'),
      gap(sakshamDegree, 'Confirm the certified disability percentage, qualifying examination gap, institution approval, entry route and rules against concurrent financial assistance.'),
    ],
  }),
  scholarship({
    id: 'aicte-swanath',
    title: 'AICTE Swanath Scholarship Scheme for Students',
    summary: 'Technical education scholarship for students in specified family circumstances.',
    description: 'AICTE supports eligible orphans, students whose parent died from COVID-19, wards of Armed Forces and Central Paramilitary Forces personnel killed in action, and students meeting its specified serious parental illness, death or disability criteria. Applicants must be studying a regular AICTE-approved technical degree or diploma and meet the scheme’s other conditions.',
    subcategory: 'Technical education scholarships',
    beneficiaries: ['Orphans', 'Students whose parent died from COVID-19', 'Wards of Armed Forces and Central Paramilitary Forces personnel killed in action', 'Students in other serious parental circumstances covered by the guidelines'],
    benefit: '₹50,000 per study year. The available award period depends on course type and current year.',
    next: 'Choose the Swanath degree or diploma entry on the National Scholarship Portal. Ask the institute which evidence applies to your family circumstance and confirm its verification deadline.',
    requirements: { age: null, income: 'Guidelines set annual family income at no more than ₹8 lakh. Some document instructions use different wording.', education: 'Regular degree or diploma at an AICTE-approved institution and course.', occupation: 'Enrolled student.' },
    sources: [{ url: swanath, label: 'AICTE degree guidelines and documents' }, { url: swanathDiploma, label: 'AICTE diploma guidelines' }],
    documents: [
      proof('bonafide', 'Institution bonafide certificate'),
      proof('secondary', 'Class 10 or equivalent marksheet'),
      proof('higher-secondary', 'Class 12 or equivalent marksheet', false, 'For the degree route'),
      proof('orphan-proof', 'Parents’ death certificates or prescribed revenue authority certificate', false, 'For the orphan route'),
      proof('covid-proof', 'Death certificate recording COVID-19 as cause', false, 'For the relevant parental death route'),
      proof('service-proof', 'Death certificate and Shaheed certificate', false, 'For eligible wards of personnel killed in action'),
      proof('income', 'Competent-authority family income certificate', false, 'Check the evidence required for your route'),
      proof('category', 'SC, ST or OBC-NCL certificate', false, 'Where applicable'),
      proof('identity', 'Aadhaar for the official application'),
      proof('promotion', 'Promotion certificate', false, 'For renewal'),
    ],
    documentsComplete: false,
    completeness: { status: 'partial', gaps: ['The guidelines do not list the supporting documents for every serious parental illness or accident scenario.', 'Some route-specific income certificate instructions say less than ₹8 lakh while the eligibility section says no more than ₹8 lakh.'] },
    rules: [
      student(swanath),
      techCourse(swanath),
      income8(swanath),
      gap(swanath, 'Confirm the family circumstance, required evidence, qualifying course, and rule against holding another Central, State or AICTE scholarship.'),
    ],
  }),
  scholarship({
    id: 'ugc-national-pg',
    title: 'National Scholarship for Post Graduate Studies',
    summary: 'University Grants Commission scholarship for the first postgraduate degree.',
    description: 'The UGC provides a merit-based award for students entering a first recognised postgraduate degree in regular, full-time mode. The postgraduate component of an eligible integrated course can qualify. Selection follows reservation and merit rules. A recipient must follow the restrictions on concurrent scholarships and appointments.',
    subcategory: 'Postgraduate scholarships',
    beneficiaries: ['Students starting their first recognised postgraduate degree'],
    benefit: '₹15,000 per month for up to ten months per year, for up to two years.',
    next: 'Apply through the National Scholarship Portal and provide your institution with the evidence it requests for verification. Use an Aadhaar-seeded, KYC-compliant bank account in your own name.',
    requirements: { age: 'Under 30 on the date of admission to the first semester or year.', income: 'UGC FAQ specifies no income ceiling.', education: 'Recognised undergraduate degree and first-year admission to a first regular, full-time postgraduate degree at an eligible institution.', occupation: 'Enrolled postgraduate student.' },
    sources: [{ url: pgGuidelines, label: 'University Grants Commission guidelines' }, { url: pgFaq, label: 'National Scholarship Portal scheme FAQ' }],
    documents: [
      proof('account', 'Details of an Aadhaar-seeded, KYC-compliant bank account in the student’s name'),
      proof('category', 'Competent-authority caste or category certificate', false, 'Where requested by the institution for the claimed category'),
      proof('institution', 'Evidence requested by the institution to verify the application', false, 'Ask your institution for its exact list'),
    ],
    documentsComplete: false,
    completeness: { status: 'partial', gaps: ['The institution determines which certificates or affidavits it needs. The UGC guidelines do not provide one universal applicant document list.'] },
    rules: [
      student(pgGuidelines),
      rule(pgGuidelines, 'education', 'eq', 'postgraduate', 'The applicant must be entering a postgraduate programme.'),
      gap(pgGuidelines, 'Confirm the first postgraduate degree, age at admission, university and course recognition, and restrictions on concurrent awards or appointments.'),
    ],
  }),
  scholarship({
    id: 'pm-yasasvi-top-class-college',
    title: 'PM YASASVI Central Sector Scheme of Top Class Education in College for OBC, EBC and DNT Students',
    summary: 'Tuition and living-cost support for eligible students at notified colleges.',
    description: 'The Ministry of Social Justice and Empowerment supports eligible Other Backward Class, Economically Backward Class and Denotified, Nomadic or Semi-Nomadic Tribe students in notified full-time college courses. Institutions verify entrance merit, available allocations and whether other siblings already receive the benefit.',
    subcategory: 'College scholarships',
    beneficiaries: ['OBC, EBC and DNT students in notified colleges and courses'],
    benefit: 'Eligible tuition and non-refundable charges within institution-specific caps, ₹3,000 per month for living expenses, ₹5,000 per year for books, and up to ₹45,000 once for a computer and accessories.',
    next: 'Find the Top Class Education in College entry on the National Scholarship Portal. Upload the income and category certificates, enter admission rank, bank and fee information, and give your institution the sibling declaration.',
    requirements: { age: null, income: 'Annual family income from all sources up to ₹2.5 lakh.', education: 'Admission to a full-time prescribed course at a notified institution under its normal selection criteria.', occupation: 'Enrolled college student.' },
    sources: [{ url: yasasvi, label: 'Ministry of Social Justice and Empowerment college guidelines' }],
    documents: [
      proof('income', 'Family income certificate'),
      proof('category', 'Caste or category certificate'),
      proof('rank', 'Admission rank and fee information'),
      proof('account', 'Bank account details'),
      proof('sibling', 'Affidavit confirming the applicant is not the third sibling receiving the benefit'),
    ],
    documentsComplete: true,
    rules: [
      student(yasasvi),
      rule(yasasvi, 'income', 'lte', 250000, 'Annual family income from all sources must be at most ₹2.5 lakh.'),
      rule(yasasvi, 'socialCategory', 'in', ['obc', 'ebc', 'dnt'], 'This scholarship is for qualifying OBC, EBC or DNT applicants.'),
      gap(yasasvi, 'Confirm the notified institution, qualifying course, merit, and sibling rules.'),
    ],
  }),
  scholarship({
    id: 'national-means-cum-merit',
    title: 'National Means-cum-Merit Scholarship Scheme',
    summary: 'Scholarship helping eligible students continue education after Class 8.',
    description: 'States and Union Territories select students through their Class 8 selection process. Scholarship ordinarily supports regular students attending government, government-aided or local-body schools through Classes 9 to 12. Income, school category, qualifying marks, selection-test performance and renewal conditions apply.',
    subcategory: 'School scholarships',
    beneficiaries: ['Meritorious students from lower-income households in eligible schools'],
    benefit: '₹12,000 per year for eligible years from Classes 9 to 12.',
    window: 'The NSP listed the 2026–27 student deadline as closed on 15 November 2026. Selection-exam dates vary by State or Union Territory.',
    closesOn: '2026-11-15',
    next: 'Ask your school or State or Union Territory education department about its selection test. If selected, apply on the National Scholarship Portal and ask your school to verify the application.',
    requirements: { age: null, income: 'Annual parental income up to ₹3.5 lakh.', education: 'Eligible school type, State or Union Territory Class 8 selection, and required marks. The rules provide mark relaxations for SC and ST students.', occupation: 'Regular school student.' },
    sources: [{ url: nmmss, label: 'Ministry of Education scheme guidelines' }],
    documents: [
      proof('account', 'Student bank account details for direct payment'),
      proof('school', 'School and State or Union Territory selection evidence', false, 'Ask your school which items to prepare for the applicable stage'),
    ],
    documentsComplete: false,
    completeness: { status: 'partial', gaps: ['Selection-exam documentation varies by State or Union Territory. The national guideline does not give a single universal checklist.'] },
    rules: [
      student(nmmss),
      rule(nmmss, 'education', 'eq', 'school', 'The applicant must be a student in the covered school classes.'),
      rule(nmmss, 'income', 'lte', 350000, 'Annual parental income must be at most ₹3.5 lakh.'),
      gap(nmmss, 'Confirm your school category, qualifying marks and performance in the local selection examination.'),
    ],
  }),
  scholarship({
    id: 'pmss-state-police-wards',
    title: 'Prime Minister’s Scholarship Scheme for Wards of States and Union Territories Police Personnel Martyred During Terror or Naxal Attacks',
    summary: 'Professional-degree scholarship for eligible wards of police personnel killed in specified attacks.',
    description: 'The Ministry of Home Affairs scholarship supports wards of State and Union Territory police personnel martyred in terror or Naxal attacks. The new applicant generally needs at least 60% in the qualifying entry examination for an eligible first professional degree. Selection is subject to the official quota.',
    subcategory: 'Professional-degree scholarships',
    beneficiaries: ['Wards of State or Union Territory police personnel martyred in terror or Naxal attacks'],
    benefit: '₹3,000 per month for girl students and ₹2,500 per month for boy students, paid annually for up to five years depending on course duration.',
    next: 'Choose the State or UT Police Personnel scheme on the National Scholarship Portal. Obtain the martyrdom certificate from the State or Union Territory authority and submit the application for institute verification.',
    requirements: { age: 'The Ministry FAQ specifies no age limit.', income: null, education: 'Eligible first professional degree with at least 60% in the minimum qualifying examination for fresh applicants.', occupation: 'Enrolled student and ward of eligible police personnel.' },
    sources: [{ url: police, label: 'Ministry of Home Affairs scheme guidelines' }, { url: policeFaq, label: 'Ministry eligibility and document FAQ' }],
    documents: [
      proof('identity', 'Aadhaar or Aadhaar enrolment ID', true, 'Use the official process for minors'),
      proof('martyrdom', 'State or Union Territory certificate confirming martyrdom in a terror or Naxal attack'),
      proof('bonafide', 'Bonafide certificate from the institution'),
      proof('marks', 'Self-attested minimum entry qualification marksheet'),
      proof('account', 'Aadhaar-seeded bank account details for payment'),
    ],
    documentsComplete: true,
    rules: [
      student(police),
      rule(police, 'education', 'eq', 'degree', 'The award is for an eligible first professional degree.'),
      gap(police, 'Confirm the parental service circumstance, minimum entry marks, qualifying course, family award limits, and rule against another scholarship or stipend.'),
    ],
  }),
]

const inspirePage = 'https://online-inspire.gov.in/'
const inspireCall = 'https://online-inspire.gov.in/Account/OpenDocument?documentId=5130603'
const inspireFaq = 'https://online-inspire.gov.in/Content/SHEFAQs2025.pdf'
const pmvbry = 'https://pmvbry.epfindia.gov.in/'
const pmvbryGuidelines = 'https://pmvbry.epfindia.gov.in/wp-content/themes/epfo-child/assets/images/PMVBRY-Final.pdf'
const pmvbryEmployee = 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2330544&lang=2&reg=48'
const epfoUan = 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2120326&lang=2&reg=48'
const skillIndia = 'https://www.skillindiadigital.gov.in/'
const jssTarget = 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2241731&lang=1&reg=3'
const jssEnrollment = 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2233626&lang=1&reg=3'
const jssIdentity = 'https://www.msde.gov.in/static/uploads/2024/05/5-1.pdf'

schemes.push(
  record({
    id: 'inspire-scholarship-higher-education',
    title: 'INSPIRE Scholarship for Higher Education',
    summary: 'Department of Science and Technology scholarship for eligible basic and natural science students.',
    description: 'The Scholarship for Higher Education is a component of Innovation in Science Pursuit for Inspired Research. The current call covers the 2025 Class 12 cohort entering eligible basic or natural science programmes in the same year. The Department considers the published board merit, entrance-rank and award pathways.',
    category: education,
    subcategory: 'Science scholarships',
    type: 'Scholarship',
    beneficiaries: ['Eligible high-achieving Class 12 graduates in basic or natural science degrees'],
    benefit: '₹60,000 per year for the current cohort. A separate eligible mentorship grant of ₹20,000 per year applies in years 3 and 4 under the published terms.',
    official: inspirePage,
    window: 'The 2025 cohort application notice lists 7 November to 7 December 2026, closing at 11:59 PM IST.',
    closesOn: '2026-12-07',
    next: 'Register or sign in to the INSPIRE portal, choose the 2025 SHE call, upload the documents the form requests, and retain the online acknowledgment. Track the result in the portal.',
    requirements: { age: 'The cohort FAQ lists 17 to 22 years.', income: null, education: 'Passed Class 12 in 2025 and entered an eligible basic or natural science programme in 2025 through a qualifying merit, rank or award pathway.', occupation: 'Enrolled science student.' },
    sources: [{ url: inspireCall, label: 'Department of Science and Technology application call and document checklist' }, { url: inspireFaq, label: '2025 cohort eligibility and benefits FAQ' }],
    documents: [
      proof('photo', 'Passport-size photograph'),
      proof('class-10', 'Class 10 marksheet or certificate for date of birth'),
      proof('class-12', 'Class 12 marksheet'),
      proof('endorsement', 'Prescribed endorsement signed by the institution head'),
      proof('board-note', 'Board eligibility or advisory note', false, 'If issued by the board'),
      proof('rank', 'Published qualifying rank or award certificate', false, 'Required for the corresponding rank or award pathway'),
    ],
    documentsComplete: true,
    rules: [
      student(inspireCall),
      rule(inspireCall, 'education', 'in', ['degree', 'postgraduate'], 'The applicant must be in one of the eligible basic or natural science programmes.'),
      gap(inspireFaq, 'Confirm the cohort age rule, the same-year 2025 enrollment, eligible subject and qualifying merit, entrance rank or award.'),
    ],
  }),
  record({
    id: 'national-apprenticeship-training-scheme',
    title: 'National Apprenticeship Training Scheme (NATS 2.0)',
    summary: 'Workplace apprenticeships for eligible graduates, diploma holders and vocational-course graduates.',
    description: 'The Ministry of Education scheme helps eligible graduates and diploma or vocational course graduates acquire practical workplace experience. Candidates register once and apply for vacancies. The recruiting establishment specifies eligible disciplines and other vacancy-specific conditions.',
    category: employment,
    subcategory: 'Apprenticeships',
    type: 'Paid training',
    beneficiaries: ['Eligible recent graduates', 'Diploma and vocational-course graduates meeting the vacancy requirements'],
    benefit: 'Stipend during eligible apprenticeship training, generally lasting six months to one year. Check the vacancy for the actual amount and duration.',
    official: natsPortal,
    window: 'The official portal provides student enrollment. Vacancy deadlines are set by recruiting establishments.',
    next: 'Enroll as a student, verify email and mobile access, and finish e-KYC. Sign in to find and apply for vacancies that accept your qualification and passing year.',
    requirements: { age: null, income: null, education: 'Completed an eligible graduate, diploma or vocational course. Individual vacancies can impose discipline, completion and other requirements.', occupation: null },
    sources: [{ url: natsPortal, label: 'Official student enrollment requirements' }, { url: natsOverview, label: 'Ministry of Education apprenticeship board overview' }, { url: natsFaq, label: 'Apprenticeship board student FAQs' }],
    documents: [
      proof('email', 'Personal email address for account activation'),
      proof('phone', 'Mobile number for verification'),
      proof('identity', 'Aadhaar for official e-KYC'),
      proof('qualification', 'Qualifying degree or provisional certificate'),
      proof('apaar', 'APAAR ID'),
    ],
    documentsComplete: true,
    rules: [
      gap(natsOverview, 'Confirm that you have already completed a qualifying graduate, diploma or vocational course and meet the particular vacancy conditions.'),
    ],
  }),
  record({
    id: 'pm-viksit-bharat-rozgar-yojana',
    title: 'Pradhan Mantri Viksit Bharat Rozgar Yojana',
    summary: 'Employment-linked incentive for eligible first-time EPF contributors.',
    description: 'The employee-side incentive under Part A is based on the first eligible employment and provident fund contribution. First-time employees must meet the EPFO definition and joining dates, continue employment for the required periods, and complete the financial literacy activity for the second installment. The employer incentive under Part B has separate rules.',
    category: employment,
    subcategory: 'First-time employment incentives',
    type: 'Employment incentive',
    beneficiaries: ['Eligible first-time EPF contributors'],
    benefit: 'One month’s EPF wage up to ₹15,000, in two installments. Eligibility and payment depend on continuous employment and the programme conditions.',
    official: pmvbry,
    window: 'The employee joining window in the scheme guidelines runs from 1 August 2025 through 31 July 2027.',
    next: 'Use the official UMANG app to generate or authenticate your UAN using Aadhaar face authentication and share your UAN with your employer. Check your Aadhaar-linked payment account and ask the employer to verify contributions.',
    requirements: { age: null, income: 'The employee’s gross monthly wages must not exceed ₹1 lakh. This is an individual wage threshold.', education: null, occupation: 'First-time contributing EPF employee who joins a qualifying establishment within the joining window.' },
    sources: [{ url: pmvbry, label: 'EPFO scheme portal' }, { url: pmvbryGuidelines, label: 'EPFO implementation guidelines' }, { url: pmvbryEmployee, label: 'Ministry of Labour and Employment first-timer instructions' }, { url: epfoUan, label: 'EPFO UAN generation instructions' }],
    documents: [
      proof('identity', 'Aadhaar for face authentication in the official UMANG app'),
      proof('uan', 'Universal Account Number authenticated using official face authentication'),
      proof('bank', 'Aadhaar-linked bank account enabled for direct benefit transfer'),
    ],
    documentsComplete: true,
    rules: [
      rule(pmvbryGuidelines, 'occupation', 'eq', 'employed', 'The employee-side benefit requires qualifying employment.'),
      gap(pmvbryGuidelines, 'Confirm first-time EPF contribution, qualifying joining date, monthly gross wages at most ₹1 lakh, continuous service and the other EPFO terms.'),
    ],
  }),
  record({
    id: 'jan-shikshan-sansthan',
    title: 'Support to Jan Shikshan Sansthan (JSS)',
    summary: 'Community-based vocational training for people with limited formal education.',
    description: 'This Ministry of Skill Development and Entrepreneurship programme supports local training through Jan Shikshan Sansthans. It targets people with limited literacy or schooling and school leavers up to Class 12. Training and assessment lead to recognised certification, and centres help with local employment and enterprise linkages.',
    category: employment,
    subcategory: 'Community skills training',
    type: 'Vocational training',
    beneficiaries: ['People with limited literacy or schooling', 'School leavers up to Class 12'],
    benefit: 'Community-based vocational training and recognised certification through participating centres.',
    official: skillIndia,
    window: 'The ministry routes enrollments through Skill India Digital Hub. Check the hub or your local centre for course intake.',
    next: 'Open Skill India Digital Hub and look for the local Jan Shikshan Sansthan training option. Ask the centre about current courses, then use the official enrollment and e-KYC process.',
    requirements: { age: '15 to 45 years.', income: null, education: 'Non-literate, newly literate or rudimentary education, or a school leaver through Class 12.', occupation: null },
    sources: [{ url: jssTarget, label: 'Ministry beneficiary and training eligibility' }, { url: jssEnrollment, label: 'Ministry enrollment and certification process' }, { url: jssIdentity, label: 'Aadhaar and alternative identification notification' }],
    documents: [
      proof('identity', 'Aadhaar for official e-KYC', false, 'If Aadhaar is pending, ask the centre about the gazette notification’s interim identification route'),
      proof('enrolment', 'Aadhaar enrollment evidence and accepted alternative identification', false, 'For the interim route where applicable'),
    ],
    documentsComplete: false,
    completeness: { status: 'partial', gaps: ['Local training providers determine any course-specific evidence in addition to the identity process.'] },
    rules: [
      rule(jssTarget, 'ageYears', 'gte', 15, 'The programme is for people aged 15 or older.'),
      rule(jssTarget, 'ageYears', 'lte', 45, 'The upper age limit is 45 years.'),
      gap(jssTarget, 'Confirm that your literacy or school-leaving situation falls within a JSS enrolment route and a local course is available.'),
    ],
  }),
)

const pmkvyGuidelines = 'https://www.msde.gov.in/static/uploads/2024/04/PMKVY-4.0-Guidelines.pdf'
const pmkvyUpdate = 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2297203&lang=2&reg=3'

schemes.push(record({
  id: 'pradhan-mantri-kaushal-vikas-yojana',
  title: 'Pradhan Mantri Kaushal Vikas Yojana 4.0',
  summary: 'Government-supported vocational training and certification in listed job roles.',
  description: 'The Ministry of Skill Development and Entrepreneurship offers Short Term Training, Special Projects and Recognition of Prior Learning under PMKVY 4.0. The training route depends on the candidate’s background and the role. Recognition of Prior Learning assesses relevant previous experience.',
  category: employment,
  subcategory: 'Vocational skills and certification',
  type: 'Vocational training',
  beneficiaries: ['Young people seeking role-based skills training', 'Workers with existing experience in eligible job roles'],
  benefit: 'Role-specific skills training or recognition of prior learning, with assessment and certification under the applicable pathway.',
  official: skillIndia,
  window: 'The Ministry reported programme activity in 2026. Check Skill India Digital Hub for current job roles and open batches.',
  next: 'Register on Skill India Digital Hub, complete the identity verification process, and look for a PMKVY 4.0 training centre or open batch matching your job role and experience.',
  requirements: { age: '15 to 45 years for Short Term Training and Special Projects. 18 to 59 years for Recognition of Prior Learning.', income: null, education: 'Education requirements vary by the job-role curriculum.', occupation: 'Recognition of Prior Learning requires relevant previous job-role experience.' },
  sources: [{ url: pmkvyGuidelines, label: 'Ministry PMKVY 4.0 guidelines' }, { url: pmkvyUpdate, label: 'Ministry parliamentary answer on current PMKVY implementation' }],
  documents: [
    proof('identity', 'Aadhaar for official identity verification'),
    proof('experience', 'Evidence of previous job-role experience', false, 'Check the accepted evidence for your Recognition of Prior Learning role'),
  ],
  documentsComplete: false,
  completeness: { status: 'partial', gaps: ['Job-role curricula and training providers may require additional evidence.', 'Open batches change by training centre and were not verified as a national intake window.'] },
  rules: [
    rule(pmkvyGuidelines, 'ageYears', 'gte', 15, 'The youngest published PMKVY route starts at 15.'),
    rule(pmkvyGuidelines, 'ageYears', 'lte', 59, 'The oldest published PMKVY route ends at 59.'),
    rule(pmkvyGuidelines, 'indianCitizen', 'eq', 'yes', 'The overview specifies Indian nationals.'),
    gap(pmkvyGuidelines, 'Confirm the age band for your pathway, the chosen job-role criteria, and prior experience where required.'),
  ],
}))

const topClassSc = 'https://scholarships.gov.in/public/schemeGuidelines/Top_Class_Education_Scheme_2018.pdf'
const topClassScFaq = 'https://scholarships.gov.in/public/schemeGuidelines/Top_Class_Education_Scheme_2018_FAQ.pdf'
const topClassSt = 'https://scholarships.gov.in/public/schemeGuidelines/tribalfellowshipguideline.pdf'
const topClassStFaq = 'https://scholarships.gov.in/public/schemeGuidelines/tribalfellowshipfaq.pdf'
const topClassStCurrent = 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2294705&lang=1&reg=3'

schemes.push(
  scholarship({
    id: 'top-class-education-sc',
    title: 'Central Sector Scholarship of Top Class Education for SC Students',
    summary: 'Tuition and academic allowance for eligible Scheduled Caste students at notified institutions.',
    description: 'The Ministry of Social Justice and Empowerment supports eligible Scheduled Caste students undertaking approved full-time studies beyond Class 12. Awards for new entrants are allocated on admission merit within each institution’s approved slots. First-year admissions in the current academic year qualify for fresh consideration.',
    subcategory: 'Higher education scholarships',
    beneficiaries: ['Scheduled Caste students admitted to notified institutions'],
    benefit: 'Tuition and non-refundable charges with a ₹2 lakh annual cap for private institutions, plus an academic allowance of ₹86,000 in year one and ₹41,000 in each later year.',
    next: 'Choose Top Class Education for SC Students in the National Scholarship Portal. Enter admission rank and fees, submit the eligibility evidence, and request verification by your institute’s nodal officer.',
    requirements: { age: null, income: 'Annual family income from all sources up to ₹8 lakh.', education: 'A full-time prescribed course after Class 12 in a notified institution. Fresh applicants must be first-year students admitted in the current academic year.', occupation: 'Enrolled student.' },
    sources: [{ url: topClassSc, label: 'Ministry scheme guidelines and notified institutions' }, { url: topClassScFaq, label: 'Official eligibility and document FAQ' }],
    documents: [
      proof('category', 'Valid Scheduled Caste certificate'),
      proof('income', 'Family income certificate', true, 'For self-employed parents, use the designated revenue certificate. For salaried parents, prepare employer certification and revenue evidence for other income as directed.'),
      proof('identity', 'Aadhaar for official registration'),
      proof('account', 'Aadhaar-seeded bank account details'),
      proof('admission', 'Admission details and admission rank'),
      proof('fees', 'Fee details required by the portal'),
    ],
    documentsComplete: true,
    rules: [
      student(topClassSc),
      rule(topClassSc, 'socialCategory', 'eq', 'sc', 'The scholarship is for Scheduled Caste students.'),
      income8(topClassSc),
      gap(topClassSc, 'Confirm the notified institution, full-time prescribed course, first-year admission for a fresh application, and merit within allotted slots.'),
    ],
  }),
  scholarship({
    id: 'top-class-education-st',
    title: 'National Fellowship and Scholarship for Higher Education of ST Students (Scholarship)',
    summary: 'Fee and academic support for eligible Scheduled Tribe students at notified institutions.',
    description: 'The scholarship component covers specified graduate and postgraduate courses at institutions notified by the Ministry of Tribal Affairs. The institution must verify qualifying merit admission and documents. Management-quota admissions at private institutions are excluded. The separate research fellowship has its own rules.',
    subcategory: 'Higher education scholarships',
    beneficiaries: ['Scheduled Tribe students in approved graduate or postgraduate programmes'],
    benefit: 'Eligible fees with a ₹2.5 lakh annual cap at private institutions, ₹3,000 monthly stipend, ₹5,000 per year for books and stationery, and ₹45,000 in one-time computer assistance.',
    next: 'Select the scholarship entry on the National Scholarship Portal after admission. This checklist covers a fresh application. For renewal, confirm the updated marksheet and certificate requirements with your institution.',
    requirements: { age: null, income: 'Scheme-defined parental or family income up to ₹6 lakh a year. The guidelines specify whose income is included in different household circumstances.', education: 'Merit admission to an approved graduate or postgraduate course in a notified institution, outside the private management quota.', occupation: 'Enrolled student.' },
    sources: [{ url: topClassSt, label: 'Ministry guidelines and evidence table' }, { url: topClassStFaq, label: 'Official applicant and document FAQ' }, { url: topClassStCurrent, label: 'Ministry confirmation of the income ceiling and covered institutions' }],
    documents: [
      proof('photo', 'Student photograph'),
      proof('category', 'Competent-authority Scheduled Tribe or Particularly Vulnerable Tribal Group certificate', true, 'For a fresh application'),
      proof('income', 'Competent-authority income certificate for the applicable financial year', true, 'For a fresh application'),
      proof('fees', 'Fee receipt'),
      proof('bank', 'Bank passbook copy in the student’s name'),
      proof('marks', 'Qualifying marksheet or certificate', true, 'Use Class 12 for fresh graduate applications, a graduation marksheet for fresh postgraduate applications, or the last passing marksheet for renewal.'),
      proof('bonafide', 'Institution bonafide certificate in the official format'),
    ],
    documentsComplete: true,
    rules: [
      student(topClassSt),
      rule(topClassSt, 'socialCategory', 'eq', 'st', 'The applicant must belong to a Scheduled Tribe.'),
      rule(topClassSt, 'education', 'in', ['degree', 'postgraduate'], 'The scholarship is for eligible graduate or postgraduate studies.'),
      gap(topClassSt, 'Confirm approved merit admission, the scheme-defined income ceiling and the restriction against another government scholarship for the same studies.'),
    ],
  }),
)

const labourWard = 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2290429&lang=2&reg=48'
const labourWardFaq = 'https://scholarships.gov.in/public/FAQ/MinistryofLabour_FAQ.pdf'
const labourWardReform = 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2231771&lang=2&reg=3'

schemes.push(scholarship({
  id: 'education-assistance-wards-beedi-mine-cine',
  title: 'Financial Assistance for Education to the Wards of Beedi, Cine and Specified Mine Workers',
  summary: 'Pre-matric and post-matric educational assistance for children of eligible workers.',
  description: 'The Ministry of Labour and Employment supports regular students whose parent has at least six months of qualifying service in beedi, cinema or specified non-coal mine work. Payment depends on the level of study. For 2026–27, the National Scholarship Portal FAQ permits eligible applicants to combine this welfare scholarship with qualifying additional aid under the current portal rules.',
  subcategory: 'Education assistance for workers’ families',
  beneficiaries: ['Children of eligible beedi workers', 'Children of eligible cinema workers', 'Children of eligible workers at specified non-coal mines'],
  benefit: '₹1,000–₹3,000 per year for school grades, ₹6,000 for listed ITI, polytechnic or degree courses, and ₹25,000 for eligible professional courses.',
  window: 'The National Scholarship Portal lists both 2026–27 student application entries as closed on 31 October 2026.',
  closesOn: '2026-10-31',
  next: 'Create or use your One Time Registration on the National Scholarship Portal. Select the pre-matric or post-matric entry for your level of study, provide the published evidence and check institute verification.',
  requirements: {
    age: null,
    income: 'Limits differ by the parent’s occupation. Beedi: ₹10,000 per month. Cine: ₹8,000 per month or ₹1 lakh if remunerated by lump sum or installments. Certain mine roles have no wage ceiling, while supervisory or managerial roles have a ₹10,000 monthly wage ceiling.',
    education: 'Regular study at a recognised institution. Passed the qualifying examination or was promoted, subject to progression and repeat-study rules.',
    occupation: 'At least one parent must have at least six months of qualifying beedi, cinema or specified non-coal mine work, including eligible contract and home-based work.',
  },
  sources: [{ url: labourWard, label: 'Ministry eligibility, rates and document list' }, { url: labourWardFaq, label: 'National Scholarship Portal current document and eligibility FAQ' }, { url: labourWardReform, label: 'Ministry update on combining welfare and merit aid' }],
  documents: [
    proof('photo', 'Student photograph'),
    proof('worker-id', 'Parent’s worker identity card or mine Form B register number'),
    proof('bank', 'Front page of the student’s bank passbook or a cancelled cheque'),
    proof('marks', 'Previous academic year passing certificate or marksheet'),
    proof('income', 'Income certificate issued by the competent revenue authority'),
  ],
  documentsComplete: true,
  rules: [
    student(labourWardFaq),
    gap(labourWardFaq, 'Confirm the parent’s covered occupation, months of service, applicable income or wage limit, the student’s study mode and progression, and current scholarship combination rules.'),
  ],
}))
