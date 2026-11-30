import { applicabilityRule, ruleOutcome, type Field, type Profile, type Rule, type Scheme } from '../shared/matching.mjs'
import { regions } from '../shared/geography.mjs'

export type Question = { field: Field; label: string; options?: readonly (readonly [string, string])[]; hint?: string }
const yesNo = [['yes', 'Yes'], ['no', 'No']] as const
const yes = (field: Field, label: string, hint?: string): Question => ({ field, label, options: yesNo, hint })

export const baseQuestions: Question[] = [
  { field: 'state', label: 'Which state or union territory applies to you?', options: regions, hint: 'Use your home state when a scheme depends on residence.' },
  { field: 'ageYears', label: 'How old are you in completed years?', hint: 'An age in years is enough. We don’t ask for a birth date.' },
  { field: 'occupation', label: 'What best describes your main activity?', options: [['student', 'Studying'], ['employed', 'Employed'], ['self-employed', 'Self-employed'], ['seeking-work', 'Looking for work'], ['farmer', 'Farming'], ['wage-worker', 'Casual or wage work'], ['retired', 'Retired'], ['homemaker', 'Homemaker'], ['other', 'Something else']] },
  { field: 'income', label: 'What is your annual household income?', hint: 'Use an approximate band or leave this blank.', options: [['up-to-1', 'Up to ₹1 lakh'], ['1-to-2.5', 'Over ₹1 lakh to ₹2.5 lakh'], ['2.5-to-3', 'Over ₹2.5 lakh to ₹3 lakh'], ['3-to-4.5', 'Over ₹3 lakh to ₹4.5 lakh'], ['4.5-to-5', 'Over ₹4.5 lakh to ₹5 lakh'], ['5-to-8', 'Over ₹5 lakh to ₹8 lakh'], ['8-to-15', 'Over ₹8 lakh to ₹15 lakh'], ['15-to-18', 'Over ₹15 lakh to ₹18 lakh'], ['over-18', 'Over ₹18 lakh']] },
]

export const details: Question[] = [
  yes('student', 'Are you currently enrolled as a student?'),
  { field: 'education', label: 'What is the most relevant level of study for the scheme you’re checking?', options: [['no-formal', 'No formal schooling'], ['school', 'School'], ['diploma', 'Diploma or ITI'], ['degree', 'Undergraduate degree'], ['postgraduate', 'Postgraduate degree'], ['other', 'Something else']] },
  { field: 'gender', label: 'Which published applicant category applies to you?', options: [['female', 'Woman or girl'], ['male', 'Man or boy'], ['other', 'Another category']] },
  { field: 'schoolPath', label: 'Where did you study continuously from Classes 6 to 12?', hint: 'If you changed between school types, skip this and confirm with your college.', options: [['government', 'Tamil Nadu government school'], ['aided-tamil', 'Tamil Nadu government-aided school, Tamil medium'], ['other', 'Another school type']] },
  yes('firstDegree', 'Are you in your first undergraduate degree, diploma or ITI course?'),
  yes('classRank', 'Were you above the 80th percentile in your Class 12 board and stream?'),
  yes('csssCourse', 'Are you in a regular degree programme at a recognized institution?'),
  yes('noGap', 'Did you start college without a gap after Class 12?'),
  yes('noOtherAid', 'Are you currently free of other scholarships, fee waivers or reimbursements?'),
  yes('listedAdmission', 'Do you have merit-based admission to a PM-Vidyalaxmi listed institution?'),
  yes('qualifyingLoan', 'Do you have an IBA-model education loan for an eligible technical or professional course in India?'),
  yes('indianCitizen', 'Are you an Indian citizen?'),
  yes('rural', 'Do you live in a rural area?'),
  yes('unemployed', 'Are you currently unemployed?'),
  yes('firstJob', 'Is this your first qualifying formal job?'),
  yes('farmer', 'Are you engaged in farming?'),
  yes('landholder', 'Do you own agricultural land recorded in your name?'),
  yes('hasBankAccount', 'Do you have a bank or post office savings account?'),
  yes('hasPuccaHome', 'Does your household own a permanent (pucca) house?'),
  yes('hasLpgConnection', 'Does anyone in your household already have an LPG connection?'),
  yes('hasToilet', 'Does your household already have access to a household toilet?'),
  yes('isRegisteredWorker', 'Are you registered with the relevant worker board or register?'),
  yes('isApprentice', 'Are you currently registered as an apprentice?'),
  yes('hasExistingAid', 'Has your household received the same or comparable benefit before?'),
  yes('isPregnant', 'Does the pregnancy or recent childbirth pathway apply to you?'),
  yes('widow', 'Does the scheme’s widow applicant category apply to you?'),
  yes('femaleHead', 'Is a woman the head of your household?'),
  yes('disability', 'Do you have a government-recognised disability?'),
  yes('incomeTaxPayer', 'Are you currently or were you previously liable to pay income tax in India?'),
  yes('belowPovertyLine', 'Is your household officially classified as below the poverty line?', 'Use official eligibility records, rather than an income estimate.'),
  { field: 'socialCategory', label: 'Which official social category applies to you?', options: [['sc', 'Scheduled Caste'], ['st', 'Scheduled Tribe'], ['obc', 'Other Backward Class'], ['ebc', 'Economically Backward Class'], ['dnt', 'Denotified, nomadic or semi-nomadic tribe'], ['ews', 'Economically Weaker Section'], ['other', 'Another category']] },
]

function mentionedFields(rule: Rule): Field[] {
  return rule.field ? [rule.field] : (rule.conditions ?? []).flatMap(mentionedFields)
}

export function followUpQuestions(catalog: Scheme[], profile: Profile, category: string): Question[] {
  const weights = new Map<Field, number>()
  for (const scheme of catalog) {
    if (category && scheme.category !== category) continue
    const geographic = applicabilityRule(scheme)
    if (geographic && ruleOutcome(geographic, profile) === 'fail') continue
    // Recalculate from base answers so changing a follow-up never moves its own control.
    const base = Object.fromEntries(baseQuestions.map(question => [question.field, profile[question.field]]))
    if (scheme.rules.some(rule => ruleOutcome(rule, base) === 'fail')) continue
    const fields = new Set(scheme.rules.filter(rule => ruleOutcome(rule, base) === 'unknown').flatMap(mentionedFields))
    for (const field of fields) weights.set(field, (weights.get(field) ?? 0) + 1)
  }
  return details
    .filter(question => weights.has(question.field))
    .sort((first, second) => (weights.get(second.field) ?? 0) - (weights.get(first.field) ?? 0))
}
