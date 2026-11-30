import { regions } from '../../shared/geography.mjs'

const health = 'Healthcare and insurance'
const women = 'Women and child welfare'
const finance = 'Financial assistance and pensions'

const seniorFaq = 'https://nha.gov.in/img/resources/English_FAQs_related_to_the_benefits_for_senior_citizens.pdf'
const seniorBenefits = 'https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2330009&lang=1&reg=3'
const panIndia = 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2290627&lang=1&reg=3'
const pmjjbyRules = 'https://www.jansuraksha.gov.in/Files/PMJJBY/English/Rules.pdf'
const pmjjbyForm = 'https://www.jansuraksha.gov.in/files/pmjjby/English/applicationform.pdf'
const pmsbyFaq = 'https://jansuraksha.gov.in/Files/PMSBY/English/FAQ.pdf'
const pmsbyForm = 'https://www.jansuraksha.gov.in/Files/PMSBY/English/ApplicationForm.pdf'
const apyDetails = 'https://pfrda.org.in/web/pfrda/schemes/atal-pension-yojana-apy'
const apyFaq = 'https://pfrda.org.in/w/faqs/atal-pension-yojana'
const jdHighlights = 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2303702&lang=2&reg=48'
const jdInstructions = 'https://pmjdy.gov.in/scheme'
const jdForm = 'https://pmjdy.gov.in/'
const ssaRules = 'https://www.nsiindia.gov.in/writereaddata/SchemeRules/SukanyaSamriddhiAccountSchemeRule.pdf'
const ssaForm = 'https://www.indiapost.gov.in/banking-services/savings'
const labour = 'https://www.labour.gov.in/offerings/schemes-and-services/details/pm-sym-QTOzATMtQWa'
const symEnrolment = 'https://www.labour.gov.in/static/uploads/2025/06/49a10165d1cf6f46e3bfbb52ba14f325.pdf'
const pmmvy = 'https://www.wcd.gov.in/offerings/pradhan-mantri-matru-vandana-yojana'
const pmmvyDocs = 'https://wcd.gov.in/women/pradhan-mantri-matru-vandana-yojna'
const pmmvyAnnual = 'https://wcd.gov.in/public/documents/uploaded/1752657934_S1PvBsDJDS.pdf'
const jssk = 'https://nhm.gov.in/WriteReadData/pdf/programmes/family-planing/guidelines/index1.php?lang=1&level=3&lid=308&sublinkid=842'
const jsskFacilities = 'https://nhm.gov.in/index4.php?lang=1&level=0&lid=171&linkid=150'
const nsap = 'https://www.dord.gov.in/static/uploads/2025/08/ee157ef592e31c4174269c49eb8eba5c.pdf'
const nsapFaq = 'https://www.dord.gov.in/static/uploads/2024/07/1ff5b85d83a44d7b22cda3b40547ed4c.pdf'
const nsapLocal = 'https://www.dord.gov.in/static/uploads/2026/05/2caa23517623f55bf4bc5521b2d3da5e.pdf'
const nsapModelForm = 'https://ssepd.odisha.gov.in/sites/default/files/2026-03/GUIDELINES%20ON%20NATIONAL%20SOCIAL%20ASSISTANCE%20PROGRAMME%20%28NSAP%29.pdf'
const nfbsBpl = 'https://sje.gujarat.gov.in/dsd/downloads/cir_12012019.pdf'
const nfbsDeathEvidence = 'https://telangana.gov.in/wp-content/uploads/2023/03/FORMOFAPPLICATIONCLAIMINGFAMILYBENEFIT-NFBS.pdf'
const telemedicine = 'https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2319427&lang=2&reg=48'
const telemedicineGuide = 'https://nhm.gov.in/New_Updates_2018/Guidelines_on_Operationalization_of_Maternal_Health_Services_during_the_Covid-19_Pandemic.pdf'
const telemedicinePortal = 'https://esanjeevani.mohfw.gov.in/'
const tbNutrition = 'https://www.pib.gov.in/PressNoteDetails.aspx?ModuleId=3&NoteId=157923&lang=2&reg=48'
const tbDbtGuide = 'https://tbcindia.mohfw.gov.in/wp-content/uploads/2023/05/23294204DBTManualForNTEP.pdf'
const tbClinicHelp = 'https://tbcindia.mohfw.gov.in/direct-benefit-transfer/'
const tbGuidelines = 'https://tbcindia.mohfw.gov.in/wp-content/uploads/2025/01/National-Guidelines-for-Management-of-DR-TB_Final.pdf'
const pmsma = 'https://pmsma.mohfw.gov.in/about-scheme/'
const pmsmaLocator = 'https://pmsma.mohfw.gov.in/pmsma-nearest-health-facility/'
const pmsmaGuide = 'https://pmsma.mohfw.gov.in/wp-content/uploads/2016/10/i-am-pregnant-women.pdf'
const rbsk = 'https://www.nhm.gov.in/index1.php?lang=1&level=0&lid=773&linkid=499'
const rbskReferrals = 'https://rbsk.mohfw.gov.in/RBSK/UI/Screening.aspx'
const rbskGuide = 'https://nhm.gov.in/New-Update-2022-24/CH-Programmes/RBSK-Resource-Materials/RBSK-Participants-manual-for-MHT.pdf'
const dialysisPortal = 'https://pmndp.mohfw.gov.in/en'
const dialysisFaq = 'https://pmndp.mohfw.gov.in/en/faqs'
const dialysisReport = 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2297506&lang=2&reg=48'
const dialysisGuide = 'https://pmndp.mohfw.gov.in/sites/default/files/2024-06/usermanual-pmndp.pdf'

const cite = (url, label) => ({ url, label })
const rule = (field, operator, value, explanation, source) => ({ field, operator, value, explanation, source })
const pending = (explanation, source) => ({ operator: 'unknown', explanation, source })
const doc = (id, name, note, required = true) => ({ id, name, required, ...(note ? { note } : {}) })
const req = (age, income = null, education = null, occupation = null) => ({ age, income, education, occupation })
const completeness = (...gaps) => ({ status: gaps.length ? 'partial' : 'verified', gaps })
const record = entry => ({
  scope: 'Central',
  states: ['all'],
  checkedOn: '2026-11-30',
  documentsComplete: true,
  completeness: completeness(),
  ...entry,
  source: entry.sources[0].url,
})

const insuranceDocuments = [
  doc('enrolment-consent', 'Signed enrolment, declaration and auto-debit consent form'),
  doc('account', 'Participating bank or post-office account details'),
  doc('nominee', 'Nominee details', 'If the nominee is a minor, the form asks for the guardian or appointee details.'),
  doc('kyc', 'One accepted identity document', 'Bring it if your bank or post office does not already have the necessary KYC record.', false),
]

const nsapSources = [
  cite(nsap, 'Rural Development Ministry scheme components and rates'),
  cite(nsapFaq, 'Rural Development Ministry application and eligibility FAQ'),
  cite(nsapModelForm, 'Rural Development Ministry guidelines and model forms, Annex III'),
  cite(nsapLocal, 'Rural Development Ministry state implementation examples'),
]

const nsapBase = {
  category: finance,
  official: nsapModelForm,
  sources: nsapSources,
  window: 'Applications are handled by the state or local authority.',
  next: 'Open the official model form in Annex III, then contact your Gram Panchayat, municipality or district welfare office to get the application in the format used locally.',
  documentsNote: 'The checklist covers the published national model application. Ask the local office about the form and evidence it accepts.',
}

const bpl = rule('belowPovertyLine', 'eq', 'yes', 'The household must meet the official Below Poverty Line criteria; a rough income estimate does not establish this.', nsap)
const ageProof = doc('age-proof', 'Accepted age proof', 'Examples in ministry guidance include a birth or school certificate. Ask your local office which alternatives it accepts.')
const povertyEvidence = doc('bpl', 'Evidence of official BPL household status', 'The authority verifies household status against its applicable records or accepted evidence.')

const pensionDocuments = [
  doc('application', 'Signed or thumb-marked pension application'),
  doc('photo', 'Applicant photograph'),
  ageProof,
  povertyEvidence,
  doc('supporting-identity', 'Aadhaar, ration card or voter ID information', 'The national model form contains fields for these records. The administering office can advise on accepted proof and alternatives.', false),
  doc('account', 'Bank or post-office account details', 'The national model form requests these details if available.', false),
]

const pmmvyStates = regions.map(([id]) => id).filter(id => id !== 'telangana')
export const schemes = [
  record({
    id: 'ayushman-vay-vandana',
    title: 'Ayushman Bharat PM-JAY — Ayushman Vay Vandana',
    summary: 'Cashless hospital care for people aged 70 or older.',
    description: 'This PM-JAY pathway covers secondary and tertiary hospital care for senior citizens regardless of economic status. Existing PM-JAY families can receive a separate senior-only top-up for eligible members. The National Health Authority issues a distinct Ayushman card after enrolment.',
    category: health, subcategory: 'Senior health cover',
    beneficiaries: ['Senior citizens aged 70 or older'],
    type: 'Health cover', benefit: 'Up to ₹5 lakh per family per year for covered hospital care.',
    official: 'https://beneficiary.nha.gov.in/',
    sources: [cite(seniorFaq, 'National Health Authority senior enrolment FAQ'), cite(seniorBenefits, 'Ministry of Health benefit details'), cite(panIndia, 'Ministry of Health nationwide implementation update')],
    window: 'Ongoing enrolment through the National Health Authority.',
    next: 'Use the NHA beneficiary portal or Ayushman app to enrol and complete Aadhaar e-KYC; use Add Member after enrolling the first eligible senior in a family.',
    requirements: req('At least 70 years old according to Aadhaar.', 'Open regardless of economic status.'),
    documents: [doc('aadhaar', 'Aadhaar for e-KYC', 'NHA lists this as the sole enrolment document. Have your Aadhaar ready for the official enrolment channel.')],
    rules: [rule('ageYears', 'gte', 70, 'Aadhaar records your age as at least 70 years.', seniorFaq)],
  }),
  record({
    id: 'pradhan-mantri-jeevan-jyoti-bima-yojana',
    title: 'Pradhan Mantri Jeevan Jyoti Bima Yojana',
    summary: 'Renewable life insurance through participating banks and post offices.',
    description: 'PMJJBY provides life cover for death from any cause, subject to policy rules. First-time and returning subscribers have a 30-day waiting period for non-accidental deaths. Premiums are auto-debited; new applicants generally join with one participating account.',
    category: health, subcategory: 'Life insurance',
    beneficiaries: ['Individual account holders aged 18 to 50'],
    type: 'Life insurance', benefit: '₹2 lakh life cover; full annual premium ₹436. Later enrolment may use a pro-rated premium.',
    official: pmjjbyForm,
    sources: [cite(pmjjbyRules, 'Department of Financial Services revised insurance rules'), cite(pmjjbyForm, 'Official enrolment consent and declaration form')],
    window: 'Annual cover runs 1 June to 31 May. Delayed enrolment is available under the published pro-rating rules.',
    next: 'Submit the consent form to your participating bank or post office and authorize the premium auto-debit.',
    requirements: req('18 to 50 years old at initial enrolment.'),
    documents: insuranceDocuments,
    rules: [
      rule('ageYears', 'gte', 18, 'Initial enrolment begins at age 18.', pmjjbyRules),
      rule('ageYears', 'lte', 50, 'The upper age for initial enrolment is 50.', pmjjbyRules),
      rule('hasBankAccount', 'eq', 'yes', 'An individual account at a participating bank or post office is required.', pmjjbyRules),
      pending('The bank or post office checks participation and confirms enrolment through only one account.', pmjjbyRules),
    ],
  }),
  record({
    id: 'pradhan-mantri-suraksha-bima-yojana',
    title: 'Pradhan Mantri Suraksha Bima Yojana',
    summary: 'Low-cost cover for accidental death and specified disabilities.',
    description: 'PMSBY provides one year of personal accident cover, renewable annually, through participating financial institutions. The benefit varies with the loss specified in scheme rules; the insurance premium is collected from the account by auto-debit.',
    category: health, subcategory: 'Accident insurance',
    beneficiaries: ['Individual or joint account holders aged 18 to 70'],
    type: 'Accident insurance', benefit: '₹2 lakh for accidental death or specified total disability, or ₹1 lakh for specified partial disability; annual premium ₹20.',
    official: pmsbyForm,
    sources: [cite(pmsbyFaq, 'Department of Financial Services coverage and eligibility FAQ'), cite(pmsbyForm, 'Official enrolment consent and declaration form')],
    window: 'Renewable each year; ask your participating bank or post office about enrolment timing.',
    next: 'Take the official consent form to your participating bank or post office and authorize auto-debit from one account.',
    requirements: req('18 to 70 years old, subject to scheme age and renewal rules.'),
    documents: insuranceDocuments,
    rules: [
      rule('ageYears', 'gte', 18, 'The minimum enrolment age is 18.', pmsbyFaq),
      rule('ageYears', 'lte', 70, 'The published enrolment age band ends at 70.', pmsbyFaq),
      rule('hasBankAccount', 'eq', 'yes', 'An individual account at a participating bank or post office is required.', pmsbyFaq),
      pending('The participating provider confirms its renewal age cutoff and the single-account declaration.', pmsbyForm),
    ],
  }),
  record({
    id: 'atal-pension-yojana',
    title: 'Atal Pension Yojana',
    summary: 'A contribution-based pension that starts at age 60.',
    description: 'Eligible subscribers pay regular contributions until age 60. Depending on the pension option selected and contributions paid, the scheme guarantees a monthly minimum. After the subscriber dies, the spouse can receive the same pension, followed by pension wealth for the nominee under scheme rules.',
    category: finance, subcategory: 'Contributory pension',
    beneficiaries: ['Indian citizens opening a new APY account', 'Unorganised workers seeking retirement income'],
    type: 'Pension', benefit: 'Guaranteed minimum pension of ₹1,000 to ₹5,000 per month from age 60, depending on the selected contribution plan.',
    official: apyDetails,
    sources: [cite(apyDetails, 'Pension Fund Regulatory and Development Authority scheme and enrolment'), cite(apyFaq, 'PFRDA detailed eligibility and account-opening FAQ')],
    window: 'Ongoing through participating banks, post offices and the linked eAPY service.',
    next: 'Submit an APY registration form at the branch holding your savings account, or follow the eAPY enrolment link on the regulator’s scheme page.',
    requirements: req('From age 18 through the 40th birthday.', 'New applicants must never have been liable to pay income tax. This is a tax status test, not a household income limit.'),
    documents: [
      doc('registration', 'APY subscriber registration form'),
      doc('savings', 'Savings bank or post-office account details'),
      doc('nominee', 'Nominee details', 'Provide spouse details if applicable.'),
      doc('aadhaar', 'Aadhaar proof', 'PFRDA says this may be provided at enrolment and must be furnished later if omitted.', false),
    ],
    rules: [
      rule('indianCitizen', 'eq', 'yes', 'The scheme is limited to Indian citizens.', apyFaq),
      rule('ageYears', 'gte', 18, 'You must be at least 18 years old.', apyFaq),
      rule('ageYears', 'lte', 40, 'Enrol by the 40th birthday; age in whole years cannot determine the exact birthday cutoff.', apyFaq),
      rule('incomeTaxPayer', 'eq', 'no', 'New applicants must never have been liable to pay Indian income tax.', apyFaq),
      rule('hasBankAccount', 'eq', 'yes', 'A savings bank account or post-office savings account is mandatory.', apyFaq),
      pending('The provider confirms the exact birthday cutoff when relevant and checks that you do not already have an APY account.', apyFaq),
    ],
  }),
  record({
    id: 'pradhan-mantri-jan-dhan-yojana',
    title: 'Pradhan Mantri Jan-Dhan Yojana',
    summary: 'A basic savings bank account for people without one.',
    description: 'PMJDY is a national financial inclusion programme. Its basic account has no minimum balance and supports direct benefit transfers. RuPay card insurance and an overdraft may be available under their own conditions. A bank may offer a restricted Small Account if standard KYC documents are unavailable.',
    category: finance, subcategory: 'Basic banking',
    beneficiaries: ['Unbanked Indian citizens'],
    type: 'Financial inclusion', benefit: 'Basic savings account with no minimum balance; separate conditions apply to overdraft and card insurance.',
    official: jdForm,
    sources: [cite(jdHighlights, 'Ministry of Finance current scheme and document overview'), cite(jdInstructions, 'Department of Financial Services branch application instructions'), cite(jdForm, 'Official account-opening form')],
    window: 'Account opening continues through bank branches and Bank Mitra outlets.',
    next: 'Take the account-opening form and accepted KYC documents to a participating bank or Bank Mitra. Ask the bank which route applies if you are a minor or lack standard KYC.',
    requirements: req('There is no national upper age limit. Minor enrolment arrangements depend on the bank channel.'),
    documents: [
      doc('form', 'Signed account-opening form'),
      doc('identity-address', 'Accepted proof of identity and address', 'Ask the bank about the Small Account route if you do not have standard documents.'),
      doc('photo', 'Recent photograph', 'Your application channel may capture it in person.'),
    ],
    rules: [
      rule('indianCitizen', 'eq', 'yes', 'The scheme is for Indian citizens.', jdHighlights),
      rule('hasBankAccount', 'eq', 'no', 'The basic account pathway is for people without a bank account.', jdHighlights),
    ],
  }),
  record({
    id: 'sukanya-samriddhi-account',
    title: 'Sukanya Samriddhi Account Scheme, 2019',
    summary: 'Government-backed savings for a girl child, opened by her guardian.',
    description: 'A guardian opens the account in the child’s name. The minimum deposit is ₹250 per financial year and the maximum is ₹1.5 lakh. Maturity is normally 21 years from opening. The notified interest rate can change. Ordinarily, a family can open accounts for up to two girls, with documented exceptions for some multiple births.',
    category: women, subcategory: 'Savings for girls',
    beneficiaries: ['Girl children younger than 10', 'Parents and legal guardians'],
    type: 'Savings scheme', benefit: 'Government-backed interest-bearing account; ₹250 minimum annual deposit.',
    official: ssaForm,
    sources: [cite(ssaRules, 'Gazetted Sukanya Samriddhi Account rules'), cite(ssaForm, 'India Post account-opening form and KYC checklist')],
    window: 'Branch or post-office account opening before the beneficiary turns 10.',
    next: 'Complete the Sukanya account section of the official form. The guardian takes it with the girl’s birth certificate, their own KYC, and the initial deposit to a participating bank or post office.',
    requirements: req('The beneficiary girl must be younger than 10 on the opening date.'),
    documents: [
      doc('form', 'Completed account-opening form'),
      doc('birth-proof', 'Girl child’s birth certificate'),
      doc('guardian-kyc', 'Guardian photograph and accepted identity/address proof'),
      doc('multiple-births', 'Guardian affidavit and relevant birth certificates', 'Needed only for the applicable multiple-birth exception to the family limit.', false),
    ],
    rules: [
      rule('gender', 'eq', 'female', 'Answer for the girl child who would hold the account.', ssaRules),
      rule('ageYears', 'lt', 10, 'The girl child must be younger than 10 at account opening.', ssaRules),
      pending('The provider checks the guardian, existing accounts, family limit and any multiple-birth exception.', ssaRules),
    ],
  }),
  record({
    id: 'pradhan-mantri-shram-yogi-maan-dhan',
    title: 'Pradhan Mantri Shram Yogi Maan-dhan',
    summary: 'A contributory pension for eligible unorganised workers.',
    description: 'The worker pays a monthly contribution based on entry age, and the Central Government matches it. A qualifying subscriber receives a guaranteed minimum pension from age 60. If the subscriber dies while receiving pension, the spouse may receive a family pension as described by the Ministry.',
    category: finance, subcategory: 'Unorganised worker pension',
    beneficiaries: ['Eligible unorganised workers aged 18 to 40', 'Workers earning at most ₹15,000 per month'],
    type: 'Pension', benefit: 'Minimum ₹3,000 per month from age 60; government matches the prescribed contribution.',
    official: 'https://maandhan.in/',
    sources: [cite(labour, 'Labour Ministry eligibility and contribution rules'), cite(symEnrolment, 'Labour Ministry CSC and online enrolment guidance')],
    window: 'Enrol through the official Maandhan portal or a Common Service Centre.',
    next: 'Use Maandhan or visit a Common Service Centre with the required records. In person, verify the contribution, pay the first enrolment contribution and authorize subsequent debits.',
    requirements: req('18 to 40 years at entry.', 'Individual earnings of ₹15,000 per month or less; income-tax payers are excluded.', null, 'Work in the unorganised sector, outside NPS, ESIC and EPFO coverage.'),
    documents: [
      doc('identity', 'Aadhaar for enrolment'),
      doc('account', 'Savings or Jan Dhan account records'),
      doc('contact', 'Mobile phone for the enrolment process'),
      doc('debit', 'Signed auto-debit mandate', 'Generated during assisted enrolment.'),
    ],
    rules: [
      rule('ageYears', 'gte', 18, 'Minimum entry age is 18.', labour),
      rule('ageYears', 'lte', 40, 'Maximum entry age is 40.', labour),
      rule('hasBankAccount', 'eq', 'yes', 'The pension contribution is debited from a savings or Jan Dhan account.', labour),
      pending('Confirm unorganised-sector work, individual monthly earnings up to ₹15,000, no NPS/ESIC/EPFO coverage and current income-tax status.', labour),
    ],
  }),
  record({
    id: 'pradhan-mantri-matru-vandana-yojana',
    title: 'Pradhan Mantri Matru Vandana Yojana',
    summary: 'Maternity cash assistance for eligible pregnant and lactating women.',
    description: 'PMMVY 2.0 supports eligible women with maternity benefits for the first living child, or a second child when that child is a girl. Each payment requires specified pregnancy, birth or immunisation milestones. Ministry guidance lists several alternative qualifying proofs of disadvantage, so the ₹8 lakh income route is only one way to qualify. The Ministry lists 35 implementing states and UTs, excluding Telangana.',
    category: women, subcategory: 'Maternity benefit', states: pmmvyStates,
    beneficiaries: ['Eligible pregnant and lactating women', 'Women applying under the first-child or second-girl-child pathway'],
    type: 'Maternity grant', benefit: '₹5,000 in two instalments for the first child, or ₹6,000 in one instalment for an eligible second girl child.',
    official: 'https://pmmvy.wcd.gov.in/',
    sources: [cite(pmmvy, 'Women and Child Development Ministry PMMVY 2.0 guidance'), cite(pmmvyDocs, 'Ministry eligibility evidence and instalment requirements'), cite(pmmvyAnnual, 'Ministry annual report and employer exclusions')],
    window: 'Up to 270 days after childbirth, with pregnancy registration required for a second-child claim.',
    next: 'Use the PMMVY citizen portal, or ask the nearest Anganwadi or ASHA worker to register the pregnancy or check a claim.',
    requirements: req('From 18 years and 7 months through 55 years at childbirth.', 'Net family income below ₹8 lakh is one qualifying route; other documented categories are accepted.', null, 'Regular Central or State government or PSU employees and women already receiving similar statutory benefits are excluded.'),
    documents: [
      doc('identity', 'Beneficiary Aadhaar'),
      doc('account', 'Beneficiary’s Aadhaar-mapped bank or post-office account details'),
      doc('contact', 'Mobile number for registration'),
      doc('eligibility', 'One accepted eligibility proof', 'Examples include an approved income certificate, BPL/NFSA ration card or another recognised category document.'),
      doc('maternal', 'Mother and Child Protection or RCHI card', 'Use the clinic records to enter pregnancy and check-up information.'),
      doc('birth', 'Child birth certificate and immunisation records', 'Needed for the applicable post-birth payment.', false),
    ],
    rules: [
      rule('gender', 'eq', 'female', 'The benefit is for eligible pregnant and lactating women.', pmmvy),
      {
        operator: 'any', explanation: 'An eligible disadvantaged category is required. Listed options include SC or ST, an official BPL ration card, or other recognised evidence.',
        source: pmmvyAnnual,
        conditions: [
          rule('socialCategory', 'in', ['sc', 'st'], 'The applicant belongs to a listed SC or ST category.', pmmvyAnnual),
          rule('belowPovertyLine', 'eq', 'yes', 'The applicant has the relevant BPL ration-card evidence.', pmmvyAnnual),
          pending('Other listed evidence, including qualifying income evidence, may establish eligibility.', pmmvy),
        ],
      },
      pending('Confirm pregnancy or lactation, child order, age at the time of childbirth, the employer and similar-benefit exclusions, and instalment milestones with the scheme worker.', pmmvyAnnual),
    ],
    completeness: completeness('Ministry overview pages differ on first-installment antenatal check count. Confirm the current portal requirement before applying.'),
    documentsComplete: false,
  }),
  record({
    id: 'janani-shishu-suraksha-karyakram',
    title: 'Janani Shishu Suraksha Karyakram',
    summary: 'Cashless maternity and infant care at public health facilities.',
    description: 'JSSK provides free delivery including caesarean care at public facilities. Covered services include drugs, diagnostics, blood, and transport. The same initiative extends to antenatal and postnatal complications and to treatment for sick infants up to one year old at public facilities.',
    category: health, subcategory: 'Public maternity and infant care',
    beneficiaries: ['Pregnant women and women with qualifying postnatal complications', 'Sick newborns and infants up to one year old'],
    type: 'Cashless health services', benefit: 'Free covered care, drugs, diagnostics and transport through government health facilities.',
    official: jssk,
    sources: [cite(jssk, 'National Health Mission eligibility and benefits'), cite(jsskFacilities, 'National Health Mission public-facility entitlements')],
    window: 'Service-based at public health facilities.',
    next: 'Contact the nearest government health facility or ASHA worker for care and transport arrangements. The national guidance describes a facility entitlement and does not advertise a separate online application.',
    requirements: req('Sick infants: up to one year old. Maternity coverage is tied to pregnancy or relevant complications.'),
    documents: [],
    documentsComplete: false,
    completeness: completeness('A standard national document list for access was not found in the published NHM entitlement pages. Confirm local procedures with the facility.'),
    rules: [
      {
        operator: 'any', explanation: 'The public-facility entitlement covers maternity care, including qualifying complications, and sick infants under one year old.',
        source: jssk,
        conditions: [
          rule('isPregnant', 'eq', 'yes', 'Currently pregnant.', jssk),
          rule('ageYears', 'lt', 1, 'The patient is an infant under one year old.', jssk),
          pending('Postnatal complications may also qualify.', jssk),
        ],
      },
      pending('Confirm the needed covered service with the government health facility.', jssk),
    ],
  }),
  record({
    ...nsapBase,
    id: 'indira-gandhi-national-old-age-pension-scheme',
    title: 'Indira Gandhi National Old Age Pension Scheme',
    summary: 'Central pension assistance for older people from BPL households.',
    description: 'The National Social Assistance Programme provides monthly support for older people. The Central Government contribution increases at age 80. In many states, the total payout includes additional state funding, which should be checked with the local authority.',
    subcategory: 'Old-age pension', type: 'Pension',
    beneficiaries: ['People aged 60 or older in officially recognised BPL households'],
    benefit: 'Central contribution of ₹200 per month at ages 60 to 79, rising to ₹500 from age 80; state top-ups vary.',
    requirements: req('At least 60 years old.', 'Official Below Poverty Line household status.'),
    documents: pensionDocuments,
    rules: [rule('ageYears', 'gte', 60, 'You must be 60 years old or older.', nsap), bpl],
  }),
  record({
    ...nsapBase,
    id: 'indira-gandhi-national-widow-pension-scheme',
    title: 'Indira Gandhi National Widow Pension Scheme',
    summary: 'Central pension assistance for qualifying widows in BPL households.',
    description: 'This NSAP programme provides monthly assistance for qualifying widows. The standard Central Government rate applies at ages 40 to 79, and the Central contribution for beneficiaries age 80 and over is higher. States can add their own support.',
    subcategory: 'Widow pension', type: 'Pension',
    beneficiaries: ['Widows aged 40 or older in officially recognised BPL households'],
    benefit: 'Central contribution of ₹300 per month at ages 40 to 79 and ₹500 for beneficiaries aged 80 or older; state top-ups vary.',
    requirements: req('At least 40 years old. Confirm how beneficiaries aged 80 or older are handled by your state.', 'Official Below Poverty Line household status.'),
    documents: [
      ...pensionDocuments.map(document => document.id === 'bpl' ? { ...document, when: bpl, note: 'Usually required. Ask the authority about the narrow exception described in the national guidelines.' } : document),
      doc('widow-status', 'Evidence of widow status', 'National guidance describes verification through the designated revenue authority or death certificate naming the surviving spouse.'),
    ],
    rules: [
      rule('ageYears', 'gte', 40, 'The minimum age under the published widow pension scheme is 40.', nsap),
      rule('widow', 'eq', 'yes', 'The applicant must be a widow.', nsap),
      {
        operator: 'any', explanation: 'Official BPL status usually applies. The ministry describes a narrow exception that requires an official check.',
        source: nsapModelForm,
        conditions: [bpl, pending('Ask the welfare office whether the narrowly defined exception applies.', nsapModelForm)],
      },
    ],
  }),
  record({
    ...nsapBase,
    id: 'indira-gandhi-national-disability-pension-scheme',
    title: 'Indira Gandhi National Disability Pension Scheme',
    summary: 'Central pension assistance for eligible people with severe or multiple disabilities.',
    description: 'Under NSAP, eligible people from Below Poverty Line households can receive a monthly Central Government contribution. The administering authority verifies the qualifying disability. States may supplement the Central contribution.',
    subcategory: 'Disability pension', type: 'Pension',
    beneficiaries: ['Adults in recognised BPL households with a qualifying severe or multiple disability'],
    benefit: 'Central contribution of ₹300 per month for beneficiaries aged 18 to 79 and ₹500 at age 80 or older; state top-ups vary.',
    requirements: req('From age 18; confirm administration of benefits at age 80 and above locally.', 'Official Below Poverty Line household status.'),
    documents: [...pensionDocuments, doc('disability-certificate', 'Qualifying disability certificate')],
    rules: [
      rule('ageYears', 'gte', 18, 'The minimum age is 18.', nsap),
      rule('disability', 'eq', 'yes', 'The pension is available for people with a qualifying disability.', nsap),
      bpl,
      pending('The local authority checks the qualifying severity or multiple-disability standard, or the dwarfism pathway named in the guidelines.', nsapModelForm),
    ],
  }),
  record({
    ...nsapBase,
    id: 'national-family-benefit-scheme',
    title: 'National Family Benefit Scheme',
    summary: 'One-time assistance to an eligible household after losing its primary breadwinner.',
    description: 'This NSAP grant supports an officially recognised Below Poverty Line household after the death of its primary breadwinner, including a woman who was a homemaker. The department describes the age band as 18 to 59 and the local authority checks the exact date and identifies the surviving household member eligible to receive payment.',
    subcategory: 'Bereavement support', type: 'Cash grant',
    beneficiaries: ['Recognised BPL households after the death of their primary breadwinner'],
    benefit: '₹20,000 one-time Central Government assistance.',
    requirements: req('The deceased primary breadwinner must have been aged 18 to 59; this is not the applicant’s age.', 'The bereaved household must meet official Below Poverty Line criteria.'),
    sources: [...nsapSources, cite(nfbsBpl, 'Rural Development Ministry BPL evidence clarification'), cite(nfbsDeathEvidence, 'Telangana application example for verifying death')],
    documents: [
      doc('application', 'Signed or thumb-marked family benefit application'),
      doc('bpl', 'BPL identification number or accepted substitute certificate'),
      doc('age-proof', 'Claimant’s proof of birth or age'),
      doc('death-proof', 'Evidence of the breadwinner’s death and age at death', 'Ask your authority which evidence it accepts. The Telangana example calls for proof such as a death certificate.'),
    ],
    next: 'Read the family benefit form in Annex III and ask your Gram Panchayat, municipality or district welfare office where to submit evidence of the death, age and household relationship.',
    rules: [bpl, pending('The authority verifies the death, the deceased’s age of 18–59 and their role as primary breadwinner.', nsap)],
  }),
  record({
    id: 'esanjeevani-national-telemedicine-service',
    title: 'eSanjeevani — National Telemedicine Service',
    summary: 'Free remote consultations through government outpatient clinics.',
    description: 'eSanjeevani connects patients to government doctors and selected specialists online. Citizens can join directly from home, or get help through an Ayushman Arogya Mandir. Clinic schedules and specialties vary by location and availability.',
    category: health, subcategory: 'Digital outpatient care',
    beneficiaries: ['Citizens seeking a public outpatient teleconsultation', 'Patients who need assisted digital access'],
    type: 'Teleconsultation', benefit: 'Free remote consultation and an electronic prescription when appropriate.',
    official: telemedicinePortal,
    sources: [cite(telemedicine, 'Health Ministry nationwide service and access options'), cite(telemedicineGuide, 'National Health Mission patient registration and consultation steps'), cite(telemedicinePortal, 'Official telemedicine portal')],
    window: 'Available around the country. Choose a scheduled outpatient clinic on the portal.',
    next: 'Open the national portal and choose patient access. Verify your mobile number, register, request a token and follow the waiting-room instructions. Ask an Ayushman Arogya Mandir if you need assisted access.',
    requirements: req(null, 'The consultation service is free.'),
    documents: [
      doc('mobile-verification', 'Access to a mobile number for verification'),
      doc('medical-records', 'Relevant reports or existing prescriptions', 'Have them available if they would help the clinician.', false),
    ],
    rules: [{
      operator: 'any', explanation: 'The Ministry describes the service as available to citizens across India. Confirm other registration circumstances with the official service.',
      source: telemedicine,
      conditions: [rule('indianCitizen', 'eq', 'yes', 'You are an Indian citizen.', telemedicine), pending('The portal can confirm other access circumstances.', telemedicine)],
    }],
  }),
  record({
    id: 'nikshay-poshan-yojana',
    title: 'Ni-kshay Poshan Yojana',
    summary: 'Monthly nutrition support for people notified with tuberculosis.',
    description: 'The Central TB Division provides financial support during TB treatment. The treating service notifies the patient in Ni-kshay and arranges direct benefit transfers. Older forms show the original benefit rate; the Ministry’s current amount is ₹1,000 per month.',
    category: health, subcategory: 'Nutrition during treatment',
    beneficiaries: ['Notified TB patients receiving treatment'],
    type: 'Nutrition grant', benefit: '₹1,000 per month for the duration of TB treatment.',
    official: tbClinicHelp,
    sources: [cite(tbNutrition, 'Health Ministry current rate and recipient criteria'), cite(tbGuidelines, 'Central TB Division treatment duration and nutrition support guidance'), cite(tbClinicHelp, 'Official direct benefit transfer forms and guidance'), cite(tbDbtGuide, 'Official beneficiary forms and bank evidence checklist')],
    window: 'Available through the treatment facility after official Ni-kshay notification.',
    next: 'Ask the treating public or private facility for its Ni-kshay notification and DBT form. Give bank evidence only to the authorised provider. Ask the provider about accepted identification alternatives if needed.',
    requirements: req(null, 'All notified TB patients are covered irrespective of income.'),
    documents: [
      doc('dbt-form', 'Signed benefit transfer form from the treating facility'),
      doc('bank-proof', 'Bank passbook, statement or cancelled cheque'),
      doc('identity', 'Aadhaar copy if available', 'Listed on the standard form. Ask the provider how to proceed if unavailable.', false),
    ],
    rules: [pending('The treating provider must verify an active TB treatment record notified in Ni-kshay.', tbGuidelines)],
  }),
  record({
    id: 'pradhan-mantri-surakshit-matritva-abhiyan',
    title: 'Pradhan Mantri Surakshit Matritva Abhiyan',
    summary: 'A scheduled free antenatal check at designated public facilities.',
    description: 'PMSMA offers a package of antenatal checks, diagnostics, counselling and appropriate referral in the second or third trimester. It supplements routine maternity care in both rural and urban settings. Staff register the patient at the facility and issue a Mother and Child Protection card.',
    category: women, subcategory: 'Antenatal screening',
    beneficiaries: ['Pregnant women in the second or third trimester'],
    type: 'Health service', benefit: 'Free antenatal consultation, included investigations and counselling at designated facilities.',
    official: pmsmaLocator,
    sources: [cite(pmsma, 'Health Ministry objectives and monthly schedule'), cite(pmsmaGuide, 'Health Ministry patient registration and services guide'), cite(pmsmaLocator, 'Designated public health facility locator')],
    window: 'The standard programme session is on the ninth of each month. Confirm the local schedule.',
    next: 'Use the official facility locator, or ask an ASHA, ANM or other local health worker where the next clinic is held. Staff register you when you arrive.',
    requirements: req(null),
    documents: [],
    documentsNote: 'The Ministry describes facility registration and issuing the maternity card on site. Contact the facility for any locally useful records.',
    rules: [
      rule('isPregnant', 'eq', 'yes', 'The service is for pregnant women.', pmsmaGuide),
      pending('The facility checks that you are in the second or third trimester.', pmsmaGuide),
    ],
  }),
  record({
    id: 'rashtriya-bal-swasthya-karyakram',
    title: 'Rashtriya Bal Swasthya Karyakram 2.0',
    summary: 'Free screening and referral for covered childhood health conditions.',
    description: 'Health teams screen children for birth defects, diseases, deficiencies and developmental delays. Screenings take place at designated delivery points, Anganwadis and government schools. District Early Intervention Centres and referred facilities provide follow-up or treatment for recognised conditions.',
    category: women, subcategory: 'Child health screening',
    beneficiaries: ['Children from birth to age 18 reached through the newborn or community screening pathways'],
    type: 'Screening and care', benefit: 'Free screening, early intervention and treatment for conditions covered by the programme.',
    official: rbsk,
    sources: [cite(rbsk, 'National Health Mission RBSK 2.0 benefit and age guidance'), cite(rbskReferrals, 'Official screening and referral channels'), cite(rbskGuide, 'Ministry screening and referral-card procedure')],
    window: 'Routine screening through public delivery points, Anganwadis and government schools. Ask about local screening dates.',
    next: 'Ask the public delivery facility, your Anganwadi worker or school about screening. If the medical team issues a referral, follow the instructions for the District Early Intervention Centre.',
    requirements: req('Children from birth to 18 years of age.', null, 'Community teams screen through notified schools or Anganwadis. Newborn screening is through delivery facilities.'),
    documents: [doc('referral', 'Screening or referral card issued by the health team', 'For referred care, carry it as instructed.', false)],
    documentsNote: 'The screening team supplies its own records and referral forms; the national guidance does not specify a prior citizen application.',
    rules: [
      rule('ageYears', 'lte', 18, 'The programme covers children from birth to age 18.', rbsk),
      pending('The screening or referral team confirms the child’s service route and any covered condition.', rbskReferrals),
    ],
  }),
  record({
    id: 'pradhan-mantri-national-dialysis-programme',
    title: 'Pradhan Mantri National Dialysis Programme',
    summary: 'Access to free dialysis for eligible patients at participating centres.',
    description: 'The National Health Mission supports district hospitals and other facilities delivering haemodialysis and peritoneal dialysis. The national programme targets poor and BPL patients for free treatment. Scheduling and registration are carried out by a participating facility, and funding routes can vary.',
    category: health, subcategory: 'Renal care',
    beneficiaries: ['Patients assessed as needing dialysis', 'Patients qualifying for the programme’s free-care pathway'],
    type: 'Treatment service', benefit: 'Free covered dialysis for eligible patients.',
    official: dialysisPortal,
    sources: [cite(dialysisReport, 'Health Ministry nationwide service update'), cite(dialysisPortal, 'Official programme and centre information'), cite(dialysisFaq, 'Government patient registration guidance'), cite(dialysisGuide, 'Government patient registration manual')],
    window: 'Facility-based enrolment and slot scheduling. Availability varies by centre.',
    next: 'Find a participating facility through the programme portal and ask the dialysis unit to confirm coverage and register you.',
    requirements: req(null, 'The national programme targets BPL patients for free treatment; the centre checks applicable funding routes.'),
    documents: [
      doc('identity', 'Aadhaar for facility portal registration'),
      doc('abha', 'ABHA ID if already created', 'The facility can generate one during registration.', false),
      doc('bpl-proof', 'Local proof for the applicable free-dialysis coverage', 'Ask the centre which evidence is accepted.', false),
    ],
    rules: [
      {
        operator: 'any', explanation: 'BPL patients are the national programme’s stated free-dialysis target. Ask the centre whether another approved coverage route applies.',
        source: dialysisPortal,
        conditions: [rule('belowPovertyLine', 'eq', 'yes', 'The household meets official BPL criteria.', dialysisPortal), pending('The facility checks other coverage routes.', dialysisGuide)],
      },
      pending('An authorised dialysis unit confirms the treatment need and facility registration.', dialysisFaq),
    ],
    documentsComplete: false,
    completeness: completeness('The exact proof for free treatment depends on the facility and funding route. The national portal describes registration but does not give one complete all-state applicant checklist.'),
  }),
]
