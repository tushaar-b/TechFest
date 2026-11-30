# HaqCheck idea brief

People can find government benefit pages and notices, yet still struggle to tell which rules apply and which records to prepare. HaqCheck provides a searchable directory of central and Tamil Nadu welfare schemes across eight categories.

A short, optional questionnaire turns published criteria into reasons a person can review. The Explore page also works without a questionnaire and offers search, category, state and government filters. Each listing links to official sources and an application route. A conditional document checklist helps people prepare when a source provides the needed requirements. Missing answers and unresolved rules remain visible, and the scheme authority makes the eligibility decision.

The current directory has 56 schemes: 40 entries marked source-complete and 16 entries with explicit gaps. The prototype measures checklist completion. User time savings, successful applications and impact on access to benefits have not been measured.

## HaqCheck Compass — Your Personal Welfare Intelligence Engine

Compass extends scheme discovery into a practical, explainable next-step tool. Its opportunity simulator makes temporary what-if changes to supported profile fields (including age, household income, education, occupation and state), reruns the same published eligibility rules, compares match-state totals and identifies schemes moving into or out of ineligibility with the specific rule explanations that changed. It does not edit or submit the original answers, persist a profile, or advise anyone to misrepresent their circumstances. Scenarios are hypothetical, not eligibility decisions.

The Smart Document Impact view brings required and conditional document guidance together for schemes that are not ruled out by the current answers. It groups only names that match after case, punctuation and spacing normalization, ranks unchecked requirements by how many matched schemes list them as required, and updates an aggregate count of schemes with all known required items marked ready. Checklist ticks stay in local browser storage. Published document gaps and conditional requirements remain visible; readiness is not eligibility.

Nine life-event paths—college, looking for work, starting a business, parenthood, agriculture, housing, healthcare, financial hardship and retirement—map to the directory’s actual categories. Each shows actual catalogue schemes and their current answer-based states. Choosing a life event does not establish eligibility. Compass runs the existing local matching engine and adds no external AI service or backend resource. Its scenarios require a questionnaire profile in the current browser session; profile answers are otherwise ephemeral.

## Household planning and action report

HaqCheck Family reuses the existing profile fields and matching rules for up to eight anonymous household members. State and household income can be shared defaults with individual overrides. Profiles and household-specific document checkboxes are stored in local browser storage with a clear action; names and identity numbers are not collected. Household opportunities are deduplicated by unique scheme ID and show which members may match. HaqCheck does not add benefit amounts or infer that multiple awards can be combined. Repeated document types are surfaced for preparation, while users are told to confirm whether separate copies are required.

The Welfare Blindspot Detector ranks unanswered fields by how many non-ineligible schemes contain unresolved published rules that depend on that field. Answers can be applied directly in results or Compass and recalculate the same local matcher. The ranking is a clarification aid, not an eligibility claim. The Welfare Passport uses the current in-session profile to produce a source-linked print/save-PDF action report with match reasons, readiness, document guidance, next steps and official links. It is advisory, not a government certificate. Personal usage impact remains unmeasured.
