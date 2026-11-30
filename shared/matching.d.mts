export type Field = 'state' | 'age' | 'ageYears' | 'student' | 'education' | 'occupation' | 'income' | 'gender' | 'schoolPath' | 'firstDegree' | 'classRank' | 'csssCourse' | 'noOtherAid' | 'noGap' | 'listedAdmission' | 'qualifyingLoan' | 'unemployed' | 'firstJob' | 'rural' | 'disability' | 'widow' | 'femaleHead' | 'farmer' | 'landholder' | 'hasBankAccount' | 'hasPuccaHome' | 'isRegisteredWorker' | 'isApprentice' | 'hasExistingAid' | 'isPregnant' | 'indianCitizen' | 'incomeTaxPayer' | 'belowPovertyLine' | 'hasLpgConnection' | 'hasToilet' | 'socialCategory'
export type Profile = Partial<Record<Field, string | number>>
export type Rule = {
  field?: Field
  operator: 'eq' | 'in' | 'lte' | 'gte' | 'lt' | 'gt' | 'all' | 'any' | 'unknown'
  value?: string | string[] | number | number[]
  conditions?: Rule[]
  explanation: string
  source: string
}
export type Document = { id: string; name: string; required: boolean; note?: string; when?: Rule }
export type Scheme = {
  id: string
  title: string
  officialName?: string
  scope: 'Central' | 'State'
  category: string
  subcategory: string
  states: string[]
  beneficiaries: string[]
  type: string
  benefit: string
  summary: string
  description: string
  source: string
  sources: { url: string; label: string }[]
  official: string
  checkedOn: string
  window: string
  closesOn?: string
  next: string
  requirements: { age: string | null; income: string | null; education: string | null; occupation: string | null }
  completeness: { status: 'verified' | 'partial'; gaps: string[] }
  rules: Rule[]
  documents: Document[]
  documentsComplete: boolean
  documentsNote: string
}
export type Outcome = 'pass' | 'unknown' | 'fail'
export type MatchState = 'eligible' | 'potential' | 'ineligible' | 'insufficient'
export type Match = { id: string; status: MatchState; reasons: { text: string; outcome: Outcome; source: string }[] }
export const choices: Readonly<Partial<Record<Field, readonly string[]>>>
export const numericFields: Readonly<Partial<Record<Field, [number, number]>>>
export function validateProfile(value: unknown): Profile | null
export function ruleOutcome(rule: Rule, profile: Profile): Outcome
export function applicabilityRule(scheme: Scheme): Rule | null
export function matchSchemes(catalog: Scheme[], profile: Profile): Match[]
export function recommendSchemes(matches: Match[], catalog: Scheme[], category?: string, limit?: number): Match[]
export function documentStatus(document: Document, profile?: Profile): 'required' | 'optional' | 'confirm' | 'not-applicable'
export function documentReadiness(scheme: Scheme, checked: string[], profile?: Profile): { completed: number; total: number; percent: number | null }
