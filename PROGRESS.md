# HaqCheck progress

## 30 November 2026 · Development setup

| Check | Result |
| --- | --- |
| `sw_vers` and `uname -m` | macOS 27.0.1 (26A434), Apple Silicon arm64 |
| `brew --version`, `node --version`, `npm --version`, `git --version` | Homebrew 7.0.17, Node.js 24.14.0, npm 11.9.0, Apple Git 2.50.1 |
| `brew install gh` and `gh --version` | Installed GitHub CLI 2.106.0 through Homebrew |
| Node runtime smoke check and `git rev-parse --is-inside-work-tree` | Node runs natively on arm64 and Git recognizes this workspace |
| `npm ping` | Official registry returned `PONG` with network approval after sandbox DNS blocked the first attempt |
| `aws --version` and `aws login help` | AWS CLI v2.42.6 with temporary browser-based credentials support |
| `aws configure list-profiles` and `aws configure get region --profile haqcheck` | Initially found zero local profiles. Configured `haqcheck` for `ap-south-1` and verified the setting |
| `aws login --profile haqcheck --region ap-south-1` | Started browser sign-in. The initial STS check returned `NoCredentials` while authorization was pending |
| `gh auth status --hostname github.com` and `gh auth login --hostname github.com --web --clipboard --git-protocol https` | Initial auth check found no verified session. Started the GitHub device flow with the code on the local clipboard |

AWS publishes Mumbai endpoints for [Amplify](https://docs.aws.amazon.com/general/latest/gr/amplify.html), [API Gateway](https://docs.aws.amazon.com/general/latest/gr/apigateway.html), [Lambda](https://docs.aws.amazon.com/general/latest/gr/lambda-service.html), and [DynamoDB](https://docs.aws.amazon.com/general/latest/gr/ddb.html). AWS account plan, credits, budgets and deployment permissions are pending AWS authentication. No AWS resources have been provisioned.

After browser sign-in was reported, `aws sts get-caller-identity --profile haqcheck --region ap-south-1` still returned `NoCredentials` (exit 253). The CLI browser authorization process was still running at that check.

The AWS sign-in page reported that the selected AWS project is assigned to Sydney (`ap-southeast-2`). Started `aws login --profile haqcheck --region ap-southeast-2` for that project. The requested deployment region remains `ap-south-1`. AWS documents that regional resources in this project model are hosted in the [project's assigned region](https://docs.aws.amazon.com/accounts/latest/reference/project-regions.html).

Repeated `aws sts get-caller-identity --profile haqcheck --region ap-southeast-2` while the Sydney authorization window was open. The check still returned `NoCredentials`. GitHub device authorization is also pending. Free Tier, credits, budgets, service access and deployment permissions remain unverified.

The user approved Sydney for deployment. `aws configure set region ap-southeast-2 --profile haqcheck` completed and `aws configure get region --profile haqcheck` returned `ap-southeast-2`.

### Verified AWS and GitHub sessions

| Check | Actual result |
| --- | --- |
| `aws sts get-caller-identity --profile haqcheck` | Passed using a temporary assumed-role session after `aws login --profile haqcheck --region ap-southeast-2 --remote` completed in Terminal |
| `gh auth status` | Passed after retrying the device flow. The previous token exchange timed out |
| `aws freetier get-account-plan-state` | `FREE`, `ACTIVE`, USD 120 in remaining Free Tier credits, plan expiry 30 May 2027 UTC |
| `aws freetier get-free-tier-usage` | No matching project service usage rows were returned at the time of the check |
| `aws budgets describe-budgets` and `describe-notifications-for-budget` | One USD 1 monthly cost budget with credits included and one USD 0.01 actual-cost notification. Its state was `OK` |
| Sydney service list calls | Amplify, API Gateway v2, Lambda, DynamoDB and CloudFormation succeeded |
| `aws iam simulate-principal-policy` | Returned `allowed` for 19 checked actions covering CloudFormation, Amplify, API Gateway, Lambda, DynamoDB, CloudWatch Logs and the Lambda role. Live execution remains the final authorization check |
| `aws cloudformation validate-template` | Passed. AWS identified `CAPABILITY_IAM` |

### Initial local MVP

- Implemented the scheme directory, skippable questionnaire, explainable results, scheme detail and document checklist. The local preview is labeled and uses the same matching engine as the Lambda handler. The five-scheme catalog has official provenance and explicit gaps.
- `npm test` passed 7 tests for matching, income boundaries, catalog sources, readiness, profile validation and API behavior. `npm run build` and `npm run infra:build` passed.
- Playwright ran against `http://127.0.0.1:5173` because the Browser plugin was unavailable. Checked 360, 768 and 1440 px for layout overflow. Verified keyboard skip and heading focus, filtering, Pudhumai Penn and Tamil Pudhalvan results, 1-of-6 checklist readiness and the official UMIS link. No runtime page errors. During the first smoke check the browser requested a missing favicon, which was fixed before testing the flows.
- The user approved public provisioning in Sydney. `aws cloudformation deploy` created its change set and began applying the stack. Catalog seeding, frontend publication and live verification are pending.

### Initial public Sydney deployment

- CloudFormation stack `haqcheck` reached `CREATE_COMPLETE` in `ap-southeast-2`. `npm run seed` wrote five public scheme records and Amplify reported its manual hosting job succeeded.
- Public site: [HaqCheck](https://main.d31gva1d594dnt.amplifyapp.com/). Public API: [health](https://hjguena160.execute-api.ap-southeast-2.amazonaws.com/health) and [catalog](https://hjguena160.execute-api.ap-southeast-2.amazonaws.com/schemes).
- Unauthenticated API smoke test passed. Health and catalog returned 200, a valid profile returned matches and no echoed profile, an invalid profile returned 400, the Amplify CORS preflight returned 204, and an unapproved origin received no CORS allow-origin header.
- Fresh signed-out Playwright browser verified the deployed desktop home and two mobile profiles at 390 px. Both profiles yielded the expected Tamil Nadu programme, the checklist reached 1 of 6 and persisted through reload, the official UMIS destination was correct, and the live build showed no local preview label. All six observed API responses returned 200. No page or console errors.
- A second Amplify job published the expanded mobile result click area. After publication, Playwright confirmed the updated public bundle, the uncertain results for a blank profile, the result arrow and official source hit areas, and zero page or console errors.
- All ten distinct government source and application URLs returned HTTP 200 from the development Mac. Two moved Ministry PDF links and an unreachable Directorate link were replaced before catalog seeding.
- Final `npm test` passed all 7 tests. The Amplify publishing command ran TypeScript and the Vite production build successfully. A pattern-based scan found no credential strings in the authored source and docs.
- The supplied rulebook was read using macOS PDFKit and agrees with [Techfest's official page](https://techfest.org/competitions/aws) on the Round 1 deadline of 30 November 2026 at 11:59 PM IST. Team registration, student verification, GitHub source publication, demo recording, Google Drive sharing and the team leader's submission remain team steps. The project has no configured Git remote.

## 30 November 2026 · Catalog expansion and live release

### Catalog and matching

- `npm run catalog:check` passed: **56 schemes**, **40 source-complete** and **16 with explicit published gaps**, across all eight requested categories. The 56 records include the original five and the records in `data/expansion/`. The database remains below the 50-scheme count target only when counting complete records; its 40 complete records exceed the 25 minimum. The rest are retained with visible gaps rather than overstated as verified.
- The validated catalog has **158 distinct official URLs**. Final `npm run catalog:check -- --links` received successful HTTP responses from 131 links. Twenty-seven could not be validated from this Mac because of certificate verification errors or timeouts. This audit did not report 404/410 responses in its final run; those 27 links need a browser or later network recheck. Schema validation enforces HTTPS government domains or an explicit official-service allowlist.
- Structured entries include descriptions, scope, applicable states, beneficiaries, requirements, data-driven eligibility rules, documents, application guidance and URL, source citations, `checkedOn`, and completeness gaps. Missing rules remain unknown and produce insufficient-information matches.
- `npm test` passed **8 tests**, including income boundaries, a matching farmer, a conflicting job-seeker profile, missing income/location, state filtering, document readiness, input validation and API behavior. `npm run typecheck`, `npm run build`, `npm run infra:build` and `unzip -tq .aws-sam/rollback/baseline-site.zip` passed.

### AWS and GitHub recheck

| Check | Actual result |
| --- | --- |
| `aws sts get-caller-identity --profile haqcheck --region ap-southeast-2` | Passed. The profile assumes the account's `AccountFullAccessRole`; account-wide permissions were not changed. |
| `gh auth status` | Passed for the existing GitHub account; no token printed in this log. |
| `aws freetier get-account-plan-state` | `FREE`, `ACTIVE`, USD 160 remaining, expires 30 May 2027 UTC. |
| `aws freetier get-free-tier-usage` | Returned no usage rows (`null`) at the post-deployment check. |
| `aws budgets describe-budgets` | “My Zero-Spend Budget,” USD 1 monthly limit, USD 0.00 actual spend after deployment; forecast not returned. |
| Sydney service list | Amplify, API Gateway, Lambda, DynamoDB and CloudFormation were available. |
| `aws cloudformation describe-stacks` | Existing `haqcheck` stack remained `CREATE_COMPLETE`. |
| `aws cloudformation validate-template` | Passed. The generated diff changes only Lambda code; hosting, API, table and policies stay unchanged. |

The deployment identity is the account's AWS-managed broad `AccountFullAccessRole`. I did not change IAM because the project rules require approval for permission changes. The Lambda execution role remains limited to scanning its own catalog table and writing its own CloudWatch log streams. The successful CloudFormation update is evidence that this specific update was permitted; it does not demonstrate least privilege for the human deployment identity.

### Sydney catalog and site deployment

- CloudFormation updated only the existing Lambda. Health and legacy v1 API routes returned HTTP 200 and the original **5-record** catalog.
- `npm run catalog:release -- haqcheck-Catalog-DJCFMWLX1KL1 stage` saved the 56-scheme payload (188,029 bytes) as revision `585062573de5ad5b0685`. Activation switched the single catalog pointer to that revision; archived baseline rows remained intact.
- Public API verification returned `GET /health` 200, `GET /schemes` 200 with 5 legacy records, and `GET /schemes?v=2` 200 with 56 records and the active revision. A synthetic `POST /match?v=2` returned 56 explainable results across eligible, insufficient and ineligible states; the response did not echo the profile.
- Rollback was exercised against the live v2 route: removed the active pointer, observed 5 baseline records at revision `baseline`, then restored revision `585062573de5ad5b0685` and observed all 56 records. No baseline rows were deleted.
- The final Amplify publish job reported success. The signed-out live Explore page loaded all 56 records, returned **8 of 56** for a “pension” search, and opened a scheme detail with sources and application guidance. Desktop and 390 px mobile layouts had no horizontal overflow. The mobile detail checklist and requirement labels were inspected after the spacing fix.
- [Live Explore Schemes page](https://main.d31gva1d594dnt.amplifyapp.com/#/explore) · [live API health](https://hjguena160.execute-api.ap-southeast-2.amazonaws.com/health) · [versioned catalog](https://hjguena160.execute-api.ap-southeast-2.amazonaws.com/schemes?v=2).
- Local rollback artifacts are `.aws-sam/rollback/baseline-template.json` and `.aws-sam/rollback/baseline-site.zip`. The ZIP passes `unzip -tq`; `infra/publish.mjs` accepts a verified site archive via `--archive`. The catalog pointer rollback is `npm run catalog:release -- <table> rollback baseline`.

GitHub auth is available, but this checkout has no configured Git remote. Source publication, Google Drive permissions, demo recording and the team leader's Techfest submission remain team actions; no submission was made.

## 30 November 2026 · Final innovation release

- Added **HaqCheck Family** at `/#/family`: anonymous member profiles reuse the existing questionnaire fields and matcher; state and household income can be shared with individual overrides. Profiles and separate per-member document readiness ticks are stored only in local storage, with a clear-household control. Household scheme opportunities are deduplicated by unique scheme ID; award amounts are never added together. Repeated document types are called out without assuming physical copies can be shared.
- Added the **Welfare Blindspot Detector** on results and Compass. It ranks unanswered profile fields by the number of not-already-ineligible schemes with an unresolved published rule using that field. Applying an answer recalculates match states in-session; unknowns are never presented as eligible.
- Added **Welfare Passport** at `/#/passport`, reachable from results and Compass. It prints/saves through the native browser dialog and contains match reasons with official rule sources, benefit descriptions, readiness status, known/conditional document guidance, next steps, application links and completeness gaps. It is labeled advisory, not an official certificate.
- Updated the landing page, `README.md`, `docs/IDEA_BRIEF.md`, `docs/BUILD_SUMMARY.md` and `docs/DEMO_SCRIPT.md`. No new dependency, backend route, AWS service or paid resource was added.
- `npm run build` passed (2195 modules); `git diff --check` passed. Final `npm run deploy:site -- d31gva1d594dnt https://hjguena160.execute-api.ap-southeast-2.amazonaws.com` production build passed and Amplify reported successful Sydney deployment.
- Focused local browser checks created two family profiles using shared state/income, confirmed scheme/document summaries and persistence through reload, applied one ranked blindspot answer after a Tamil Nadu student questionnaire, and opened a Passport with 42 catalog-derived entries, 136 rule source links and its native print control. Family and Passport had no horizontal overflow at 390px.
- Signed-out live smoke check reached Family, Compass and Passport on the published site. Family displayed one anonymous profile and 56 unique scheme IDs with no mobile overflow; Compass contained both simulator and blindspot panel; Passport displayed the report, print control and 180 rule-source links for the current browser’s blank profile. Local profile data is not sent to the API.

## 30 November 2026 · HaqCheck Compass

- Added the dedicated `/#/compass` route and navigation/landing CTAs. Reuses the 56-record catalog and shared `matchSchemes` engine; no dependencies, API contract, DynamoDB contents or AWS resources changed.
- Opportunity Simulator uses a separate hypothetical profile, including age, state, income, occupation, education and optional additional supported fields. Match-state totals are compared side by side. Schemes moving into or out of ineligibility show the exact changed rule explanation and before/scenario outcomes. Reset restores the original in-session profile; scenario values are not submitted or persisted.
- Smart Document Impact groups exact document names after case, punctuation and spacing normalization, counts unique schemes with required or confirmation items, ranks missing required items by affected scheme count, and updates the aggregate known-document readiness count. Compass checklist state is saved locally. Dataset completeness/conditional gaps remain disclosed; readiness is not eligibility.
- Added nine life-event paths mapped to existing categories. They display catalogue-derived counts and real scheme names/states and navigate to filtered Explore results; selecting an event does not imply eligibility. Added empty-profile, catalog-loading and catalog-error states.
- Updated `docs/IDEA_BRIEF.md`, `docs/BUILD_SUMMARY.md` and `docs/DEMO_SCRIPT.md` with the actual feature design, limitations and demo flow.
- `npm run deploy:site -- d31gva1d594dnt https://hjguena160.execute-api.ap-southeast-2.amazonaws.com`: TypeScript and Vite production build passed (2192 modules); Amplify reported successful deployment to Sydney.
- Focused local Playwright flow completed: answered the questionnaire as a Tamil Nadu student, reached Compass, changed hypothetical age from 20 to 67, observed exact age-limit explanations and match transitions, reset to age 20, checked local checklist storage, and selected “Looking for work” to display four actual schemes.
- Cache-busted live browser check loaded 56 schemes, nine life-event choices and four actual cards at `/#/compass`; 390px viewport had `scrollWidth=390` (no horizontal overflow). A prior cached HTML check served old CSS; the cache-busted request loaded the latest published stylesheet and verified the fix.

## 30 November 2026 · Landing page

- Added a dedicated editorial landing page at `/` using the existing cream, sage and forest palette and Fraunces/Manrope typography. The existing Explore Schemes page remains at `/#/explore`; the questionnaire, matching and detail screens remain connected.
- Added the responsive hero/product preview, trust strip with the live catalog count, problem/solution, three-step flow, database-driven category links, application readiness example, final CTA and independent-service disclaimer. Category cards use the actual catalog categories and counts. Loading and catalog error states are visible instead of silently rendering empty categories.
- Published to the existing Sydney Amplify site: [https://main.d31gva1d594dnt.amplifyapp.com/](https://main.d31gva1d594dnt.amplifyapp.com/). `npm run deploy:site -- d31gva1d594dnt https://hjguena160.execute-api.ap-southeast-2.amazonaws.com` completed successfully; TypeScript and Vite production build passed (2191 modules).
- Live Playwright smoke check: at desktop width, headline rendered, dynamic catalog showed 56 schemes and 8 categories, with no horizontal overflow. At 390 px mobile width, the CTA remained present and there was no horizontal overflow. The existing CTA route was verified on the prior live build; its route handler was not changed in this refinement.
