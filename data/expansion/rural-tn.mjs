const agriculture = 'Agriculture and rural development'
const housing = 'Housing and basic necessities'
const tamilNadu = 'Tamil Nadu welfare'

const source = (url, label) => ({ url, label })
const rule = (reference, field, operator, value, explanation) => ({
  field, operator, value, explanation, source: reference.url,
})
const unresolved = (reference, explanation) => ({
  operator: 'unknown', explanation, source: reference.url,
})
const doc = (id, name, required = true, note) => ({
  id, name, required, ...(note ? { note } : {}),
})
const record = ({ gaps = [], ...scheme }) => ({
  checkedOn: '2026-11-30',
  scope: 'Central',
  states: ['all'],
  documentsComplete: true,
  ...scheme,
  requirements: { age: null, income: null, education: null, occupation: null, ...scheme.requirements },
  completeness: { status: gaps.length ? 'partial' : 'verified', gaps },
})
const stateRecord = scheme => record({ scope: 'State', states: ['tamil-nadu'], category: tamilNadu, ...scheme })

const kisanGuidelines = source('https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf', 'Agriculture Ministry operating guidelines')
const kisanEligibility = source('https://www.pib.gov.in/PressNoteDetails.aspx?ModuleId=3&NoteId=156092&lang=2&reg=3', 'Official eligibility, exclusions and verification')
const kisanPortal = source('https://www.pmkisan.gov.in/RegistrationFormupdated.aspx', 'Official new farmer registration')
const kisanContinuation = source('https://www.pib.gov.in/PressReleasePage.aspx?PRID=2292437&lang=1&reg=1', 'Cabinet approval for continuation through 2030–31')
const kisanIndiaGuide = source('https://www.india.gov.in/category/benefits-social-development/subcategory/benefits-grants-subsidies/details/pradhan-mantri-kisan-samman-nidhi-pm-kisan', 'National Portal of India scheme entry')
const cropGuidelines = source('https://www.pmfby.gov.in/downloads', 'Agriculture Ministry downloads and operating guidelines')
const cropRules = source('https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2197713&lang=2&reg=48', 'Agriculture Ministry crop insurance response')
const cropPortal = source('https://www.pmfby.gov.in/farmerRegistrationForm', 'National Crop Insurance Portal farmer registration')
const cropEnrolment = source('https://pmfby.gov.in/pdf/RFPEVNCIP.pdf', 'Official portal enrolment documentation')
const workAct = source('https://cdnbbsr.s3waas.gov.in/s3b427426b8acd2c2e53827970f2c2f526/uploads/2025/12/2025123118733044.pdf', 'Gazette of India, Schedule II')
const workFaq = source('https://www.pib.gov.in/FaqDetails.aspx?ModuleId=4&NoteId=158511&lang=1&reg=48', 'Rural Development Ministry registration and work FAQ')
const workPortal = source('https://vbgramg.dord.gov.in/vbgramg/home.aspx', 'Rural Development Ministry programme portal')
const lpgDocuments = source('https://www.pmuy.gov.in/ujjwala2.html', 'Ujjwala eligibility and application checklist')
const lpgFaq = source('https://www.pmuy.gov.in/faq.html', 'Fuel Ministry benefits and eligibility FAQ')
const lpgForm = source('https://www.pmuy.gov.in/documents/Ujjwala-KYC_englishnew.pdf', 'Official Ujjwala KYC form')
const solarRules = source('https://mnre.gov.in/static/uploads/2025/07/5307df6a2e5fa7bdf8a5efa80a5ab29c.pdf', 'Renewable Energy Ministry residential subsidy guidelines')
const solarDocuments = source('https://mnre.gov.in/static/uploads/2025/07/f33438b00a6b6ef9609cd33aae52ba60.pdf', 'Renewable Energy Ministry application and subsidy evidence')
const solarUpdate = source('https://www.pib.gov.in/PressReleasePage.aspx?PRID=2290402&lang=1&reg=48', 'Government update on residential consumer eligibility')
const solarPortal = source('https://pmsuryaghar.gov.in/', 'National residential solar application portal')
const urbanGuidelines = source('https://pmay-urban.gov.in/uploads/guidelines/Operational-Guidelines-of-PMAY-U-2.pdf', 'Housing Ministry PMAY-U 2.0 operating guidelines')
const urbanPortal = source('https://pmaymis.gov.in/PMAYMIS2_2024/PMAY_SURVEY/EligiblityCheck.aspx', 'Housing Ministry application and eligibility portal')
const urbanAHP = source('https://pmay-urban.gov.in/uploads/guidelines/AHP-SOP.pdf', 'Official affordable housing application guide')
const ruralHousingUpdate = source('https://www.pib.gov.in/PressReleasePage.aspx?PRID=2288998&lang=1&reg=3', 'Rural Development Ministry 2026 assistance update')
const ruralHousingSurvey = source('https://pmayg.dord.gov.in/netiay/writereaddata/Circulars/SOP_AwaasPlus2024.pdf', 'Rural Development Ministry Awaas+ survey procedure')
const ruralHousingGuide = source('https://www.pib.gov.in/PressReleasePage.aspx?PRID=2074713&lang=1&reg=3', 'Rural housing eligibility and application guide')
const ruralHousingPortal = source('https://web.umang.gov.in/landing/department/pmayg.html', 'Government UMANG PMAY-G service')
const toiletRules = source('https://swachhbharatmission.ddws.gov.in/faq', 'Drinking Water and Sanitation Department eligibility FAQ')
const toiletPortal = source('https://sbm.gov.in/SBM_DBT/secure/login.aspx', 'Rural household toilet citizen registration')
const toiletUpdate = source('https://www.pib.gov.in/PressReleasePage.aspx?PRID=2196977', 'Jal Shakti Ministry citizen application notice')

export const schemes = [
  record({
    id: 'pm-kisan-samman-nidhi',
    title: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
    summary: 'Income support for qualifying families with cultivable land in their names.',
    description: 'The Agriculture Ministry transfers income support to verified farmer families. The state or union territory checks land records and the scheme’s exclusions. The portal also flags certain post-February 2019 land acquisitions and duplicate household claims for physical verification.',
    category: agriculture, subcategory: 'Farmer income support',
    beneficiaries: ['Landholding farmer families with cultivable land'],
    type: 'Income support', benefit: '₹6,000 annually in three equal transfers.',
    official: kisanPortal.url, sources: [kisanEligibility, kisanGuidelines, kisanPortal, kisanContinuation, kisanIndiaGuide],
    window: 'New farmer registration is listed on the official portal. State verification follows.',
    next: 'Register in the farmer portal or ask a Common Service Centre for help. Complete e-KYC, then use the official portal to track verification and payments.',
    requirements: {
      income: 'There is no universal rupee income ceiling in the published criteria. Recent income tax payment and the listed economic-status exclusions can disqualify a farmer family.',
      occupation: 'A qualifying farmer family with cultivable land shown in official ownership records.',
    },
    documents: [
      doc('identity', 'Aadhaar for e-KYC'),
      doc('land', 'Cultivable land ownership record'),
      doc('bank', 'Bank account and IFSC details'),
      doc('farmer-id', 'Farmer ID', false, 'Prepare it if the registration portal requires it for your state.'),
    ],
    rules: [
      rule(kisanEligibility, 'landholder', 'eq', 'yes', 'The farmer family must hold cultivable land in its name.'),
      unresolved(kisanGuidelines, 'State authorities verify land records and exclusions, including covered public office or employment, professional practice, income tax and pension status.'),
    ],
  }),
  record({
    id: 'pradhan-mantri-fasal-bima-yojana',
    title: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    summary: 'Crop insurance for eligible cultivators in notified crop and season combinations.',
    description: 'Farmers with an insurable interest in a notified crop can enrol by the local seasonal cutoff. The scheme covers defined crop losses subject to the insurance terms, rather than guaranteeing a fixed payout.',
    category: agriculture, subcategory: 'Crop insurance',
    beneficiaries: ['Owner cultivators', 'Eligible tenant farmers and sharecroppers'],
    type: 'Crop insurance', benefit: 'Farmer premium caps are generally 2% for Kharif food and oilseed crops, 1.5% for Rabi food and oilseed crops, and 5% for notified annual commercial or horticultural crops, subject to the scheme terms.',
    official: cropPortal.url, sources: [cropGuidelines, cropRules, cropEnrolment, cropPortal],
    window: 'Seasonal enrolment closes on the date in the state notification for the crop and area.',
    next: 'Check the notification for your crop, location and season. Register with the National Crop Insurance Portal or contact a participating bank or Common Service Centre.',
    requirements: { occupation: 'Cultivating a notified crop as an eligible owner, tenant farmer or sharecropper, with insurable interest.' },
    documents: [
      doc('identity', 'Aadhaar or permitted Aadhaar enrolment evidence'),
      doc('cultivation', 'Land or cultivation entitlement records', true, 'Tenant and sharecropper evidence depends on the state notification.'),
      doc('sowing', 'Sowing certificate or permitted declaration', false, 'Confirm the current state notification and enrolment route.'),
      doc('bank', 'Bank passbook or account details'),
    ],
    rules: [
      rule(cropRules, 'farmer', 'eq', 'yes', 'The applicant must be a cultivator with an insurable interest in the crop.'),
      unresolved(cropGuidelines, 'The crop, area and season must be notified and the application must meet the local cutoff.'),
    ],
  }),
  record({
    id: 'vb-g-ram-g',
    title: 'Viksit Bharat – Guarantee for Rozgar and Ajeevika Mission (Gramin)',
    summary: 'A statutory rural wage-employment guarantee for households whose adults volunteer for unskilled manual work.',
    description: 'The law took effect on 1 July 2026 and replaced MGNREGA. Existing e-KYC-verified job cards remain valid during the transition to Gramin Rozgar Guarantee Cards. Registered adult members may request work from the Gram Panchayat.',
    category: agriculture, subcategory: 'Rural livelihoods',
    beneficiaries: ['Rural households with adult members willing to undertake unskilled manual work'],
    type: 'Employment guarantee', benefit: '125 days of guaranteed wage employment per eligible rural household in a financial year.',
    official: workPortal.url, sources: [workAct, workFaq, workPortal],
    window: 'Statutory registration through the Gram Panchayat. Confirm the local work calendar.',
    next: 'Apply for household registration at the Gram Panchayat. Provide the household names, ages and address. Use a valid transitional job card or the new guarantee card to request work.',
    requirements: {
      age: 'An adult household member may register and request work.',
      occupation: 'Adult members must be willing to undertake unskilled manual work. Current unemployment is not a published criterion.',
    },
    documents: [
      doc('household', 'Household names, ages and address for registration'),
      doc('card', 'Gramin Rozgar Guarantee Card or valid transitional job card', false, 'Used for the work request after registration.'),
    ],
    rules: [
      rule(workAct, 'rural', 'eq', 'yes', 'The household must live in a rural area.'),
      rule(workAct, 'ageYears', 'gte', 18, 'An adult household member must submit the registration or work request.'),
      unresolved(workAct, 'The member must volunteer for unskilled manual work. Confirm household registration and job-card status with the Gram Panchayat.'),
    ],
  }),
  record({
    id: 'pradhan-mantri-ujjwala-yojana',
    title: 'Pradhan Mantri Ujjwala Yojana 2.0 (PMUY)',
    summary: 'A deposit-free LPG connection for eligible adult women in poor households without an existing LPG connection.',
    description: 'The applicant chooses an eligible oil marketing company distributor and submits a deprivation declaration alongside the household identity and KYC documents. A family composition declaration can be used through the prescribed migrant route.',
    category: housing, subcategory: 'Clean cooking',
    beneficiaries: ['Women aged 18 or over in qualifying poor households without an LPG connection'],
    type: 'LPG connection', benefit: 'Deposit-free LPG connection, installation, first refill and stove for eligible beneficiaries.',
    official: lpgDocuments.url, sources: [lpgDocuments, lpgFaq, lpgForm],
    window: 'The official page lists a new connection application route. Confirm local intake with the distributor.',
    next: 'Open the new connection page, choose a participating distributor and submit the KYC application online or at the distributor.',
    requirements: { age: '18 years or older.', income: 'A poor household verified with the official deprivation declaration. The programme does not state a general rupee ceiling on the application page.' },
    documents: [
      doc('kyc', 'Ujjwala KYC form'),
      doc('photo', 'Applicant photograph'),
      doc('identity', 'Aadhaar copies for the applicant and adult household members on the family document'),
      doc('address', 'Current address proof', false, 'Required when the address on Aadhaar differs. Migrants may use the prescribed declaration.'),
      doc('family', 'Ration card or government family-composition document', true, 'The prescribed migrant self-declaration can substitute where applicable.'),
      doc('bank', 'Bank passbook copy or cancelled cheque'),
      doc('deprivation', 'Signed deprivation declaration'),
    ],
    rules: [
      rule(lpgDocuments, 'ageYears', 'gte', 18, 'The applicant must be at least 18 years old.'),
      rule(lpgDocuments, 'gender', 'eq', 'female', 'The official application lists adult women as applicants.'),
      rule(lpgDocuments, 'hasLpgConnection', 'eq', 'no', 'The applicant’s household must have no existing LPG connection with an oil marketing company.'),
      unresolved(lpgFaq, 'The distributor evaluates the household’s deprivation declaration.'),
    ],
  }),
  record({
    id: 'pm-surya-ghar-muft-bijli-yojana',
    title: 'PM Surya Ghar: Muft Bijli Yojana',
    summary: 'Central financial assistance for eligible residential grid-connected rooftop solar systems.',
    description: 'Residential consumers can apply to install an eligible solar system at their premises. The national portal handles registration, vendor selection and the subsidy claim. The local electricity distribution company checks the installation and approves commissioning.',
    category: housing, subcategory: 'Household electricity',
    beneficiaries: ['Eligible residential electricity consumers', 'Qualifying housing societies and resident welfare associations for common facilities'],
    type: 'Installation subsidy', benefit: 'Standard household subsidy is ₹30,000 per kW for the first 2 kW and ₹18,000 for the next 1 kW, up to ₹78,000. Special-category rates may differ.',
    official: solarPortal.url, sources: [solarRules, solarDocuments, solarUpdate, solarPortal],
    window: 'The national residential registration page is available. Installation depends on distribution-company approval.',
    next: 'Register under the residential connection on the national portal. Follow the vendor, meter, inspection and bank evidence steps before requesting the subsidy.',
    documents: [
      doc('electricity', 'Valid residential electricity consumer account number'),
      doc('bank', 'Bank account proof', true, 'Use the permitted cancelled cheque, bank statement, passbook or equivalent at subsidy claim.'),
      doc('photos', 'Geotagged site and installation photos', false, 'Required during the installation and claim workflow.'),
      doc('meter', 'Metering agreement and distribution-company commissioning report', false, 'These are completed during connection approval.'),
    ],
    rules: [
      unresolved(solarUpdate, 'A qualifying residential grid connection from the local electricity distribution company is required.'),
      unresolved(solarRules, 'The installation site, system and prior subsidy history must comply with the distribution-company and ministry requirements.'),
    ],
  }),
  record({
    id: 'pradhan-mantri-awas-yojana-urban-2',
    title: 'Pradhan Mantri Awas Yojana – Urban 2.0',
    summary: 'Housing assistance for eligible urban families to build, buy or rent an affordable home.',
    description: 'PMAY-U 2.0 offers beneficiary-led construction, affordable housing in partnership, affordable rental housing and interest subsidy. Each route has its own income and property conditions. The local authority or lending institution verifies the application.',
    category: housing, subcategory: 'Urban housing',
    beneficiaries: ['Eligible urban households in the EWS, LIG or MIG income groups'],
    type: 'Housing assistance', benefit: 'Eligible EWS families may receive up to ₹2.5 lakh under specified construction or partnership routes. Rental and interest-subsidy terms follow their respective routes.',
    official: urbanPortal.url, sources: [urbanGuidelines, urbanPortal, urbanAHP],
    window: 'The unified portal offers eligibility and application entry. Local availability varies by housing route.',
    next: 'Review the four choices in the official portal, choose the route that fits and apply online or through your Urban Local Body or Common Service Centre.',
    requirements: { income: 'Up to ₹3 lakh for EWS, ₹6 lakh for LIG or ₹9 lakh for MIG. Individual routes can apply lower limits.' },
    documents: [
      doc('household-identity', 'Aadhaar details for applicant and relevant family members'),
      doc('bank', 'Bank account details'),
      doc('income', 'Income evidence', true, 'Follow the proof required by the selected route and authority.'),
      doc('land', 'Proof of available land ownership', false, 'For beneficiary-led construction on your own land.'),
      doc('declaration', 'No-pucca-house and previous-assistance declaration', false, 'Use the form required by the application route.'),
    ],
    rules: [
      rule(urbanGuidelines, 'rural', 'eq', 'no', 'The household must reside in an eligible urban area.'),
      rule(urbanGuidelines, 'hasPuccaHome', 'eq', 'no', 'The family must not own a pucca house anywhere in India for the applicable housing routes.'),
      rule(urbanPortal, 'income', 'lte', 900000, 'The broadest income ceiling among the routes is ₹9 lakh a year. Lower limits apply to particular routes.'),
      unresolved(urbanGuidelines, 'The selected route and any government housing allotment in the last 20 years must be checked.'),
    ],
  }),
  record({
    id: 'pradhan-mantri-awaas-yojana-gramin',
    title: 'Pradhan Mantri Awaas Yojana – Gramin (PMAY-G)',
    summary: 'Financial assistance for eligible rural households to construct a pucca home.',
    description: 'The scheme prioritises eligible houseless households and those in qualifying kutcha or dilapidated homes. Local authorities apply the exclusion rules and verify survey records before sanctioning a house.',
    category: housing, subcategory: 'Rural housing',
    beneficiaries: ['Eligible houseless or poorly housed rural households identified and verified through the programme’s process'],
    type: 'Housing grant', benefit: 'Unit assistance of ₹1.20 lakh in plain areas and ₹1.30 lakh in the specified north-eastern and hilly states and union territories.',
    official: ruralHousingPortal.url, sources: [ruralHousingUpdate, ruralHousingGuide, ruralHousingSurvey, ruralHousingPortal],
    window: 'Selection through verified survey and priority lists. Confirm whether any new survey or correction window is open locally.',
    next: 'Check the official service and ask your Gram Panchayat about the Awaas+ survey or priority list, verification, and the current enrolment channel in your village.',
    requirements: { income: 'Awaas+ applies an income-based exclusion together with asset and other exclusions. Verify the current local survey criteria.' },
    documents: [
      doc('identity', 'Aadhaar for verified household identification'),
      doc('bank', 'Aadhaar-linked bank or post office account details', false, 'Required at the benefit payment stage.'),
      doc('survey', 'Survey information on the current house and proposed site', false, 'The survey process collects location and photographs when applicable.'),
    ],
    documentsComplete: false,
    gaps: ['The local survey window and a universal pre-application document checklist could not be confirmed.'],
    rules: [
      rule(ruralHousingGuide, 'rural', 'eq', 'yes', 'The applicant household must be in an applicable rural area.'),
      unresolved(ruralHousingSurvey, 'The authorities check deprivation, current housing, assets, earnings and survey-list status. A self-check does not substitute for the survey.'),
    ],
  }),
  record({
    id: 'swachh-bharat-gramin-household-toilet',
    title: 'Swachh Bharat Mission (Grameen), Phase II – Individual Household Latrine',
    summary: 'A rural sanitation incentive for new eligible households that need an individual household toilet.',
    description: 'The Department of Drinking Water and Sanitation supports construction of household toilets under Phase II. Eligibility is checked locally. The citizen portal can accept an application and provide tracking.',
    category: housing, subcategory: 'Sanitation',
    beneficiaries: ['Rural households that lack an individual toilet and meet the published beneficiary conditions'],
    type: 'Sanitation incentive', benefit: '₹12,000 for construction of an individual household toilet for a new eligible household.',
    official: toiletPortal.url, sources: [toiletRules, toiletUpdate, toiletPortal],
    window: 'Citizen registration is available. Confirm the current local verification and intake process.',
    next: 'Use the citizen registration portal or ask the Gram Panchayat to confirm eligibility and the supporting information required.',
    requirements: { income: 'Eligibility is determined by the programme’s household categories and local verification.' },
    documents: [doc('registration', 'Mobile number for citizen portal registration', false, 'This is for portal sign-in. Confirm the full application evidence locally.')],
    documentsComplete: false,
    gaps: ['A complete applicant-facing document checklist has not been confirmed.'],
    rules: [
      rule(toiletRules, 'rural', 'eq', 'yes', 'The incentive is for eligible rural households.'),
      rule(toiletRules, 'hasToilet', 'eq', 'no', 'This incentive supports new toilets for eligible households.'),
      unresolved(toiletRules, 'The local authority must confirm the beneficiary category and household eligibility.'),
    ],
  }),
]

const enamRules = source('https://enam.gov.in/resources/registration-guideline', 'Agriculture Ministry farmer registration guide')
const enamDocs = source('https://www.enam.gov.in/web/stakeholders-Involved/farmers', 'National Agriculture Market farmer checklist')
const enamPortal = source('https://enam.gov.in/NAMV2/home/other_register.html', 'National Agriculture Market registration')
const enamUpdate = source('https://www.pib.gov.in/PressReleasePage.aspx?PRID=2251543&lang=1&reg=3', 'Agriculture Ministry update')
const msmeDistrict = source('https://cuddalore.nic.in/new-page/', 'District Industries Centre scheme and document directory')
const msmeIncentives = source('https://msmeonline.tn.gov.in/pdf/RTI_ENGLISH_%20UPDATION_PDF_REG.pdf', 'Tamil Nadu Industries Commissionerate incentives and coverage')
const tweesEligibility = source('https://www.msmeonline.tn.gov.in/twees/check_your_eligibility.php', 'Tamil Nadu MSME Department eligibility and subsidy')
const tweesFaq = source('https://msmeonline.tn.gov.in/twees/pdf/twees_faqs.pdf', 'Tamil Nadu MSME Department TWEES application evidence')
const tweesPortal = source('https://www.msmeonline.tn.gov.in/twees/index.php', 'Tamil Nadu TWEES new application and scheme dashboard')
const uyegpPortal = source('https://www.msmeonline.tn.gov.in/uyegp', 'Tamil Nadu UYEGP application portal')
const uyegpProcedure = source('https://msmeonline.tn.gov.in/needs/pdf/uyegp_flow.pdf', 'Tamil Nadu UYEGP application procedure')
const aabcsPortal = source('https://www.msmeonline.tn.gov.in/aabcs', 'Tamil Nadu AABCS application portal')
const girlChildOfficial = source('https://www.tnsocialwelfare.tn.gov.in/en/specilisationschild-welfare/chief-ministers-girl-child-protection-scheme', 'Tamil Nadu Social Welfare Department scheme page')
const girlChildDocs = source('https://cdnbbsr.s3waas.gov.in/s30013bcbcc8a03817c639a9e89c4ad3b7/uploads/2025/09/20250908896034870.pdf', 'Official Social Welfare policy and document guide')
const girlChildUpdate = source('https://coimbatore.nic.in/chief-ministers-girl-child-protection-scheme-applications-invited-for-new-enrolment-and-maturity-benefits/', 'Coimbatore District October 2026 eligibility and intake notice')
const esevaiRoutes = source('https://www.tnesevai.tn.gov.in/citizen/Pages/ServiceList.aspx', 'Tamil Nadu e-Sevai supported services and required documents')
const esevaiServices = source('https://www.tnesevai.tn.gov.in/Pages/ServiceList.aspx', 'Tamil Nadu e-Sevai citizen service catalogue')
const egovServices = source('https://deg.tn.gov.in/services.html', 'Tamil Nadu e-Governance citizen and centre information')
const fisheriesRules = source('https://chengalpattu.nic.in/departments/fisheries/', 'Chengalpattu District Fisheries Department scheme details')
const fisheriesPolicy = source('https://tiruvarur.nic.in/departments/animal/', 'Tiruvarur District Fisheries Department schemes, updated September 2026')
const livestockPortal = source('https://tnahschemes.tn.gov.in/', 'Tamil Nadu Animal Husbandry scheme application portal')
const livestockCriteria = source('https://coimbatore.nic.in/departments/animal-husbandry-department-2/', 'District Animal Husbandry scheme eligibility and conditions')
const livestockGazette = source('https://www.stationeryprinting.tn.gov.in/extraordinary/2026/493_Ex_II_1_2026.pdf', 'Tamil Nadu Government Gazette, Animal Husbandry notifications')
const goatNotice = source('https://coimbatore.nic.in/notice/vetri-magalir-goat-rearing-scheme/', 'Coimbatore District intake and deadline for goats')
const cowNotice = source('https://coimbatore.nic.in/notice/free-milch-cow-distribution-scheme-for-rural-women/', 'Coimbatore District intake and deadline for milch cows')

schemes.push(
  record({
    id: 'national-agriculture-market',
    title: 'National Agriculture Market (e-NAM)',
    summary: 'Free registration for farmers to sell produce through an electronic network of participating agricultural markets.',
    description: 'The Agriculture Ministry’s National Agriculture Market links participating mandis. Farmers can register to list produce and access transparent bidding and electronic settlement, subject to participating market procedures.',
    category: agriculture, subcategory: 'Agricultural market access',
    beneficiaries: ['Farmers selling produce through participating agricultural markets'],
    type: 'Market access', benefit: 'Fee-free farmer registration, electronic bidding access and settlement into the registered bank account. This is a marketing service.',
    official: enamPortal.url, sources: [enamRules, enamDocs, enamPortal, enamUpdate],
    window: 'Farmer registration is listed on the official platform. Market and commodity participation varies locally.',
    next: 'Choose the Farmer registration type and a participating market in the e-NAM form, or take the supported records to an e-NAM mandi. The local market verifies the registration.',
    requirements: { occupation: 'Farmer registration is for producers selling agricultural commodities through a participating mandi.' },
    documents: [
      doc('identity', 'Government-issued identity proof'),
      doc('bank', 'Bank passbook or cancelled cheque'),
      doc('registration', 'Contact and address details for the official registration form'),
    ],
    rules: [rule(enamDocs, 'farmer', 'eq', 'yes', 'This registration pathway applies to farmers selling produce.')],
  }),
  stateRecord({
    id: 'tn-women-entrepreneurs-empowerment',
    title: 'Tamil Nadu Women Entrepreneurs Empowerment Scheme (TWEES)',
    summary: 'Capital subsidy for qualifying women and transgender entrepreneurs establishing a small enterprise in Tamil Nadu.',
    description: 'The MSME Department supports qualifying new units. The published project ceiling is ₹10 lakh and the minimum promoter contribution is 5%. The department lists specific priority groups and a limited exception for eligible Kalaignar Kaivinai Thittam top-up cases.',
    subcategory: 'Entrepreneurship',
    beneficiaries: ['Women entrepreneurs', 'Transgender entrepreneurs domiciled in Tamil Nadu'],
    type: 'Capital subsidy', benefit: '25% capital subsidy up to ₹2 lakh for an eligible project.',
    official: tweesPortal.url, sources: [tweesEligibility, tweesFaq, tweesPortal, msmeDistrict],
    window: 'FY 2026–27 new application and upload links are posted on the scheme portal.',
    next: 'Choose New Application from the TWEES portal, then upload the required documents. Your District Industries Centre can help with the project and category checks.',
    requirements: { age: '18 to 55 years.', income: 'No income ceiling.', education: 'No minimum educational qualification.', occupation: 'A qualifying woman or transgender entrepreneur applying for an eligible enterprise project.' },
    documents: [
      doc('identity', 'Aadhaar'),
      doc('family', 'Tamil Nadu family ration card'),
      doc('project', 'Project report'),
      doc('community', 'Community certificate', false, 'Prepare it for a category claim. The scheme FAQ lists it among documents.'),
      doc('quotation', 'Vendor quotation showing its GST number'),
      doc('photo', 'Colour passport-size photograph'),
      doc('bank', 'Bank passbook'),
      doc('special-category', 'Applicable priority-category certificate', false, 'For disability, transgender status, widow status or BPL category, as applicable.'),
      doc('education', 'School or qualification records', false, 'The FAQ says these are optional.'),
      doc('affidavit', 'Prescribed affidavit', false, 'Confirm when it is required in the loan or application workflow.'),
    ],
    rules: [
      rule(tweesEligibility, 'ageYears', 'gte', 18, 'Applicants must be at least 18.'),
      rule(tweesEligibility, 'ageYears', 'lte', 55, 'Applicants must be no older than 55.'),
      unresolved(tweesEligibility, 'The District Industries Centre verifies Tamil Nadu domicile, applicant category and eligible project cost.'),
      unresolved(tweesFaq, 'Only a new unit normally qualifies. Verify any Kalaignar Kaivinai Thittam top-up exception with the department.'),
    ],
  }),
  stateRecord({
    id: 'tn-unemployed-youth-employment-generation',
    title: 'Unemployed Youth Employment Generation Programme (UYEGP)',
    summary: 'Bank-linked self-employment subsidy for qualifying unemployed young people starting a trading business.',
    description: 'Tamil Nadu’s District Industries Centres assess applications for eligible trading businesses. The state commissionerate lists promoter contribution and bank sanction as part of the approval process.',
    subcategory: 'Self-employment',
    beneficiaries: ['Educated unemployed applicants proposing an eligible trading business'],
    type: 'Credit-linked subsidy', benefit: '25% of eligible project cost, with subsidy capped at ₹3.75 lakh on the published terms.',
    official: uyegpPortal.url, sources: [msmeDistrict, msmeIncentives, uyegpProcedure, uyegpPortal],
    window: 'Applications are routed through the MSME Directorate. Confirm local intake with the District Industries Centre if the portal is unavailable.',
    next: 'Choose the new application in the UYEGP portal and prepare the documents for the District Industries Centre. Complete its interview and training steps when requested.',
    requirements: { age: '18 to 45 years for general applicants. The special-category maximum is 55 years.', income: 'Cuddalore’s official district directory lists annual family income below ₹8 lakh. Confirm the current threshold with the District Industries Centre when applying.', education: 'Pass in at least Class 8.', occupation: 'Unemployed and proposing an eligible trading business.' },
    documents: [
      doc('school', 'School or college transfer certificate or school record sheet'),
      doc('identity', 'Ration card, Aadhaar or voter identification'),
      doc('quotation', 'Valid vendor quotation with GST number'),
      doc('community', 'Community certificate', false, 'Submit where required by category. The district document list includes it.'),
      doc('special-category', 'Special-category supporting certificate', false),
    ],
    rules: [
      rule(msmeIncentives, 'ageYears', 'gte', 18, 'The applicant must be at least 18.'),
      rule(msmeIncentives, 'ageYears', 'lte', 55, 'The highest category-specific age ceiling is 55.'),
      rule(msmeDistrict, 'unemployed', 'eq', 'yes', 'This programme is for unemployed applicants.'),
      unresolved(msmeDistrict, 'The District Industries Centre must verify Class 8 completion, applicant category, current income limit and eligible trading project.'),
    ],
    gaps: ['Official district pages give different historical income limits. Confirm the current cap with the District Industries Centre.'],
  }),
  stateRecord({
    id: 'tn-annal-ambedkar-business-champions',
    title: 'Annal Ambedkar Business Champions Scheme (AABCS)',
    summary: 'Capital and interest support for qualifying Scheduled Caste and Scheduled Tribe entrepreneurs in Tamil Nadu.',
    description: 'The programme supports eligible new and existing enterprises in manufacturing, services and trade. The District Industries Centre verifies the applicant and expenditure and coordinates the sanction process.',
    subcategory: 'Entrepreneurship',
    beneficiaries: ['Scheduled Caste entrepreneurs', 'Scheduled Tribe entrepreneurs'],
    type: 'Business subsidy', benefit: '35% capital subsidy on eligible project cost, capped at ₹1.50 crore, and a 6% interest subvention under the scheme terms.',
    official: aabcsPortal.url, sources: [msmeDistrict, msmeIncentives, aabcsPortal],
    window: 'The District Industries Centre lists online application. Confirm current intake and lender arrangements locally.',
    next: 'Use the AABCS application portal linked by the District Industries Centre. Prepare your category certificate and project documents, then follow the district and lender verification steps.',
    requirements: { age: 'Up to 55 years.', education: 'No minimum educational qualification.', occupation: 'An eligible Scheduled Caste or Scheduled Tribe entrepreneur with a qualifying new or existing enterprise.' },
    documents: [
      doc('community', 'Scheduled Caste or Scheduled Tribe community certificate'),
      doc('identity', 'Ration card, Aadhaar or voter identification copy'),
      doc('project', 'Project report, original and duplicate'),
      doc('quotation', 'Valid vendor quotations with GST number'),
    ],
    rules: [
      rule(msmeIncentives, 'ageYears', 'lte', 55, 'The applicant must be no older than 55.'),
      rule(msmeDistrict, 'socialCategory', 'in', ['sc', 'st'], 'The applicant must belong to a Scheduled Caste or Scheduled Tribe.'),
      unresolved(msmeIncentives, 'The District Industries Centre verifies enterprise and project expenditure eligibility before sanction.'),
    ],
  }),
  stateRecord({
    id: 'tn-chief-ministers-girl-child-protection',
    title: 'Chief Minister’s Girl Child Protection Scheme',
    summary: 'A fixed-deposit benefit for qualifying Tamil Nadu families with one or two girl children.',
    description: 'Tamil Nadu places a fixed deposit in the beneficiary’s name. Maturity payment is due at age 18 subject to the official education and evidence conditions. Enrolment and maturity claims have different evidence requirements.',
    subcategory: 'Child welfare',
    beneficiaries: ['Qualifying families with one or two girl children and no male child under the published programme rules'],
    type: 'Fixed deposit', benefit: '₹50,000 for one girl child, or ₹25,000 each for two girl children under the relevant component.',
    official: egovServices.url, sources: [girlChildOfficial, girlChildDocs, girlChildUpdate, esevaiServices, egovServices],
    window: 'Apply before the relevant girl child turns three. Confirm the component and latest eligibility with the district office.',
    next: 'Ask an authorised e-Sevai centre or your District Social Welfare Office for the Girl Child Protection Scheme component and current intake checklist.',
    requirements: { age: 'For new enrolment apply before the only girl reaches age three, or before the second girl reaches age three under the two-child component.', income: 'The published programme guide lists annual family income up to ₹72,000. Confirm the latest district requirements.', education: 'For maturity payment, the 2026 Coimbatore notice requires the beneficiary to have appeared for the Class 10 public examination and have its mark sheet.' },
    documents: [
      doc('birth', 'Girl child birth certificate'),
      doc('parent-age', 'Parent age evidence'),
      doc('sterilisation', 'Sterilisation certificate'),
      doc('income', 'Income certificate from the Taluk Office'),
      doc('family', 'No male child certificate'),
      doc('residence', 'Tamil Nadu residence or domicile certificate'),
      doc('community', 'Community certificate'),
    ],
    rules: [
      unresolved(girlChildDocs, 'Officials confirm household composition, family income, Tamil Nadu domicile, enrolment timing and the current parental sterilisation requirement.'),
    ],
    gaps: ['Published official materials list different parental age cutoffs for sterilisation. The Social Welfare Office should confirm the current rule before submission.'],
  }),
  stateRecord({
    id: 'tn-marine-fisherwomen-savings-relief',
    title: 'Tamil Nadu Marine Fisherwomen Savings-cum-Relief Scheme',
    summary: 'Seasonal savings and relief for qualifying marine fisherwomen during the lean fishing months.',
    description: 'Tamil Nadu provides annual lean-season savings-cum-relief support to marine fisherwomen. The district administration lists ₹4,500 per beneficiary. Applicants should confirm the current enrolment conditions and contribution schedule with their local Fisheries office.',
    subcategory: 'Fishing livelihoods',
    beneficiaries: ['Marine fisherwomen in Tamil Nadu'],
    type: 'Seasonal relief', benefit: 'The published scheme amount is ₹4,500 including the beneficiary contribution, paid for the lean fishing period.',
    official: 'https://www.tnesevai.tn.gov.in/', sources: [fisheriesRules, fisheriesPolicy, esevaiRoutes],
    window: 'The district website lists the scheme as implemented in September 2026. Confirm local enrolment dates and contribution schedule with the Fisheries Office.',
    next: 'Use an authorised e-Sevai centre or contact the corresponding Assistant Director of Fisheries to confirm current conditions and apply.',
    requirements: { occupation: 'Marine fisherwoman in Tamil Nadu. Ask the local Fisheries office to confirm current enrolment conditions.' },
    documents: [
      doc('aadhaar', 'Aadhaar card'), doc('photo', 'Recent applicant photograph'),
      doc('ration', 'Smart ration card number'), doc('bank', 'First page of bank passbook'),
      doc('cooperative', 'Fisheries cooperative passbook with photograph'), doc('voter', 'Voter card'),
      doc('biometric', 'Biometric identity card'), doc('address', 'Address proof', false, 'Listed when the address differs from Aadhaar.'),
    ],
    rules: [
      unresolved(fisheriesRules, 'Current age, poverty-status, activity and cooperative-membership conditions must be confirmed with the local Fisheries office.'),
    ],
    documentsComplete: false,
    documentsNote: 'The e-Sevai service page lists this checklist. Confirm the current requirements with the local Fisheries office before applying.',
    gaps: ['Current official district pages confirm the scheme and amount, but the latest full applicant conditions and an open intake period were not published. Confirm these with the local Fisheries Department.'],
  }),
  stateRecord({
    id: 'tn-vetri-magalir-goat-rearing',
    title: 'Vetri Magalir Goat Rearing Scheme',
    summary: 'Subsidised goats or sheep and related support for qualifying rural applicants in notified Tamil Nadu blocks.',
    description: 'Tamil Nadu’s Animal Husbandry Department verifies households and undertakes field inspections before selecting recipients. The first phase in Coimbatore district covers Anaimalai Panchayat Union.',
    subcategory: 'Livestock livelihoods',
    beneficiaries: ['Eligible rural destitute widows, deserted women, transgender people, women with disabilities and women with eligible disabled dependants'],
    type: 'Livestock grant', benefit: 'Five goats or sheep worth ₹30,000 at 100% subsidy, two years of insurance and support for transport and feed. Proper maintenance can qualify for a later ₹2,000 incentive.',
    official: livestockPortal.url, sources: [livestockPortal, livestockCriteria, livestockGazette, goatNotice],
    window: 'Coimbatore’s Anaimalai window is 27 November to 17 December 2026. Confirm dates and selected blocks for other districts.',
    next: 'Choose the Goat Rearing Scheme in the Animal Husbandry portal or ask a designated veterinary office for application assistance. The department verifies documents and visits the household.',
    requirements: { age: '18 to 60 years.', income: 'Annual household income must not exceed ₹2.50 lakh in the published Coimbatore eligibility guidance.', occupation: 'The published rules exclude specified regular public-sector employees from eligible households.' },
    documents: [
      doc('family', 'Family or smart ration card'),
      doc('identity', 'Aadhaar or identity evidence permitted under the Gazette'),
      doc('age', 'Age evidence'),
      doc('income', 'Income certificate'),
      doc('land', 'Landholding certificate'),
      doc('livestock', 'Animal holding certificate'),
      doc('category', 'Evidence of relevant eligibility category', true, 'For example, the applicable widow, deserted woman, transgender or disability certificate.'),
      doc('community', 'Community certificate', false),
    ],
    rules: [
      rule(livestockCriteria, 'ageYears', 'gte', 18, 'The minimum age is 18.'),
      rule(livestockCriteria, 'ageYears', 'lte', 60, 'The maximum age is 60.'),
      rule(livestockCriteria, 'rural', 'eq', 'yes', 'The programme covers eligible residents of selected rural village panchayats.'),
      rule(livestockCriteria, 'income', 'lte', 250000, 'The published family income ceiling is ₹2.50 lakh.'),
      unresolved(livestockCriteria, 'The department verifies location, applicant category, land and livestock ownership, public employment and prior Animal Husbandry scheme benefits.'),
    ],
  }),
  stateRecord({
    id: 'tn-free-milch-cow-distribution',
    title: 'Distribution of Milch Cows at Free Cost to Rural Women',
    summary: 'A milch cow and related support for eligible women and transgender people in notified Tamil Nadu rural areas.',
    description: 'Households must have adequate cattle-rearing arrangements and meet the programme’s ownership, income and prior-benefit checks. The first phase in Coimbatore district covers Anaimalai Panchayat Union.',
    subcategory: 'Livestock livelihoods',
    beneficiaries: ['Eligible rural women and transgender people with cattle-rearing facilities'],
    type: 'Livestock grant', benefit: 'One milch cow worth ₹50,000 at 100% subsidy, two years of insurance and support for immediate fodder and transport.',
    official: livestockPortal.url, sources: [livestockPortal, livestockCriteria, livestockGazette, cowNotice],
    window: 'Coimbatore’s Anaimalai intake is 27 November to 17 December 2026. Confirm any other district’s schedule.',
    next: 'Select the milch cow scheme in the Animal Husbandry portal. A local veterinary institution can assist with application and verification preparation.',
    requirements: { age: '18 to 60 years.', income: 'Annual household income must not exceed ₹2.50 lakh in the published Coimbatore eligibility guidance.', occupation: 'The published rules exclude specified regular public employees and elected or salaried local-body members.' },
    documents: [
      doc('family', 'Family or smart ration card'),
      doc('identity', 'Aadhaar or identity evidence permitted under the Gazette'),
      doc('age', 'Age evidence'),
      doc('income', 'Income certificate'),
      doc('land', 'Landholding certificate'),
      doc('livestock', 'Animal holding certificate'),
      doc('category', 'Applicable status or community certificate', false, 'For a priority or reserved-category claim.'),
    ],
    rules: [
      rule(livestockCriteria, 'ageYears', 'gte', 18, 'The minimum age is 18.'),
      rule(livestockCriteria, 'ageYears', 'lte', 60, 'The maximum age is 60.'),
      rule(livestockCriteria, 'rural', 'eq', 'yes', 'The scheme is available in notified rural areas.'),
      rule(livestockCriteria, 'income', 'lte', 250000, 'The published family income ceiling is ₹2.50 lakh.'),
      unresolved(livestockCriteria, 'The department checks site, notified block, animal and land ownership, eligible household status, public employment and prior livestock assistance.'),
    ],
  }),
)

const foodRules = source('https://dfpd.gov.in/pradhan-mantri-garib-kalyan-anna-yojana/en', 'Food and Public Distribution Department programme benefits')
const foodFaq = source('https://dfpd.gov.in/faqs/en', 'Food and Public Distribution Department eligibility FAQ')
const foodRationPortal = source('https://nfsa.gov.in/portal/appl/', 'National Food Security Portal state ration-card application directory')
const foodIdentityRules = source('https://dfpd.gov.in/WriteReadData/AnnualRecordUploadDocuments/b9c640b8-5889-4ffd-a62d-5b56c5d4f029_Food%20AR%202024-25%20English%20small%20size.pdf', 'Food and Public Distribution Department identity rules and exceptions')
const farmerPensionRules = source('https://www.pib.gov.in/PressReleasePage.aspx?PRID=2309204&lang=1&reg=6', 'Agriculture Ministry 2026 pension update and eligibility')
const farmerPensionFaq = source('https://pmkisan.gov.in/Documents/PMKMYFAQs.pdf', 'Agriculture Ministry PM-KMY eligibility and application FAQ')
const farmerPensionApply = source('https://www.pib.gov.in/PressNoteDetails.aspx?ModuleId=3&NoteId=159959&lang=1&reg=48', 'Official Common Service Centre enrolment steps')

schemes.push(
  record({
    id: 'pradhan-mantri-garib-kalyan-anna-yojana',
    title: 'Pradhan Mantri Garib Kalyan Anna Yojana (PMGKAY)',
    summary: 'Free monthly foodgrains for households with eligible National Food Security Act ration cards.',
    description: 'The Food and Public Distribution Department provides the regular NFSA foodgrain entitlement at zero charge under PMGKAY. State and union territory governments identify eligible households and issue Antyodaya Anna Yojana or Priority Household cards. An existing card holder uses the ration system to claim the entitlement.',
    category: housing, subcategory: 'Food security',
    beneficiaries: ['Antyodaya Anna Yojana card households', 'Priority Household ration-card beneficiaries'],
    type: 'Foodgrain entitlement', benefit: '35 kg monthly per eligible Antyodaya household or 5 kg per eligible Priority Household member, free of charge.',
    official: foodRationPortal.url, sources: [foodRules, foodFaq, foodRationPortal, foodIdentityRules],
    window: 'The central free-foodgrain provision is published for the five years from 1 January 2024. Local ration-card intake and collection dates vary.',
    next: 'Use your eligible NFSA ration card at the designated fair price shop. If you do not have a ration card, use the NFSA directory to find your state or union territory application process.',
    requirements: { income: 'State and union territory governments set the applicable household identification conditions for AAY and PHH ration cards.' },
    documents: [
      doc('ration-card', 'Valid Antyodaya Anna Yojana or Priority Household ration card', true, 'This is the prerequisite for collecting foodgrains. A new card is applied for through the state or union territory.'),
      doc('identity', 'Identity or Aadhaar enrolment evidence accepted by the ration office', false, 'Follow the documented alternative verification steps if Aadhaar has not been assigned.'),
    ],
    rules: [
      unresolved(foodFaq, 'The household must already hold a valid Antyodaya Anna Yojana or Priority Household ration card.'),
    ],
  }),
  record({
    id: 'pradhan-mantri-kisan-maandhan-yojana',
    title: 'Pradhan Mantri Kisan Maandhan Yojana (PM-KMY)',
    summary: 'A voluntary pension for eligible small and marginal landholding farmers.',
    description: 'Eligible farmers join through a Common Service Centre and make regular contributions. The central government contributes an equal amount. The Life Insurance Corporation of India manages the pension fund and pays eligible subscribers from age 60. The scheme is separate from PM-KISAN income support.',
    category: agriculture, subcategory: 'Farmer pension',
    beneficiaries: ['Eligible small and marginal farmers with cultivable landholdings up to two hectares'],
    type: 'Contributory pension', benefit: 'Minimum assured pension of ₹3,000 per month at age 60 under the scheme terms. Farmer contributions range from ₹55 to ₹200 monthly by entry age, matched by the central government.',
    official: farmerPensionApply.url, sources: [farmerPensionRules, farmerPensionFaq, farmerPensionApply],
    window: 'The Agriculture Ministry’s September 2026 guidance confirms enrolment at Common Service Centres.',
    next: 'Take the published documents to a Common Service Centre. The operator verifies details and submits the enrolment. Review and sign the mandate and make your first contribution there.',
    requirements: { age: '18 to 40 years on entry. Pension begins at age 60 under the scheme terms.', income: 'Published exclusions include income-tax payment and certain higher economic status categories.', occupation: 'Eligible small or marginal farmer with recorded cultivable landholding up to two hectares.' },
    documents: [
      doc('identity', 'Aadhaar'),
      doc('bank', 'Bank account details'),
      doc('telephone', 'Mobile number for enrolment verification'),
      doc('mandate', 'Signed enrolment and auto-debit mandate', false, 'Generated during Common Service Centre enrolment.'),
      doc('land', 'Cultivable land record', false, 'Officials verify the applicable state or union territory land record.'),
    ],
    rules: [
      rule(farmerPensionRules, 'ageYears', 'gte', 18, 'The entry age is at least 18.'),
      rule(farmerPensionRules, 'ageYears', 'lte', 40, 'The entry age is no more than 40.'),
      rule(farmerPensionFaq, 'landholder', 'eq', 'yes', 'The farmer must have cultivable land in their name.'),
      rule(farmerPensionRules, 'incomeTaxPayer', 'eq', 'no', 'Income-tax payment in the specified assessment year is an exclusion.'),
      unresolved(farmerPensionFaq, 'Confirm the two-hectare limit, the applicable land-record cutoff and exclusions for other pensions or economic-status categories.'),
    ],
  }),
)
