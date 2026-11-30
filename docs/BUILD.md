# Build and deployment plan
## Architecture
Browser -> Amplify Hosting (React static SPA) -> API Gateway HTTP API -> Lambda -> DynamoDB scheme catalog. Lambda evaluates submitted profile in memory; do not persist profiles. CloudWatch operational logs only, no request bodies. Use least-privilege IAM and CORS restricted to deployed frontend and local development origins. Public API has validation, small payload limits and conservative throttling. No login needed. No Bedrock unless all P0 and submission tasks complete and access/cost approved.

## Suggested layout (create during implementation)
- src/ frontend pages/components/types
- backend/ Lambda handler and matching logic (shared pure TS/JS module if practical)
- infra/ reproducible AWS SAM or equivalent IaC, seed script
- data/ verified scheme JSON + sources
- tests/ matching and readiness tests
- .env.example, package scripts, PROGRESS.md

Choose one package manager and commit lockfile. Keep dependencies small. Prefer Node LTS supported by AWS Lambda and local machine. Define API contract: GET /schemes (public catalog); POST /match (validated profile -> results with reasons and unknowns). GET /health optional. No raw personal profile in response or logs. Configure VITE_API_BASE_URL; explicit VITE_DEMO_MODE for local fixture usage. Production build must fail or show clear error if API URL absent, not fake live results. Keep demo data separate.

## Timeboxes (elapsed)
0:00–0:30: inspect repo/toolchain, confirm AWS account/region/credits and student status with team, scaffold, run dev server, start official scheme research. If AWS CLI credentials exist, read-only identity check; do not print secrets.
0:30–1:30: questionnaire + landing + initial verified catalog and matching tests. Start Amplify deployment setup early.
1:30–2:30: results/detail/readiness and backend API; deploy a thin vertical slice as soon as possible.
2:30–3:30: DynamoDB seed, integrate production API, validate real live flow. Use parallel independent tasks if agent supports them.
3:30–4:30: verified data, mobile polish, errors, accessibility, tests. Feature freeze.
4:30–5:30: production smoke tests, fix blockers, collect small usability test evidence if feasible.
5:30–6:30: idea brief, build summary, README, demo recording and Drive folder.
6:30–7:00: verify public access and team leader submits. For 6h budget cut P1 and compress polish, not submission checks.

## AWS deployment
Check actual account plan, region availability, service eligibility and credits; do not assume zero cost. Ask for approval before provisioning resources. Prefer reproducible SAM template for Lambda/API/DynamoDB (on-demand capacity, minimal logs retention, no VPC/NAT); use Amplify manual static deployment or Git integration as available. If Amplify is unavailable, consider AWS S3 + CloudFront only with approval and remaining time. Never expose private buckets or credentials. Document exact commands based on installed tools and actual account, region and stack outputs. Set frontend API URL, deploy dist, configure SPA routing, update allowed origin and smoke-test from an unauthenticated browser. Keep URL accessible through Dec 17 demo day; do not tear down before then. Provide cleanup instructions for after event. If no AWS access, do not pretend local or non-AWS hosting meets requirements.

## Tests
Unit: boundaries, unknowns, mismatches, unmodeled criteria, conditional documents, empty checklist. API: invalid input, valid input, catalog read, error handling. UI: complete two contrasting profiles, check readiness, official links, mobile layout, keyboard navigation. Run lint/typecheck/test/build and record actual outcomes. Verify deployed API and frontend from fresh browser; no secrets in bundle or Git. Measure actual user task time only with consenting testers; distinguish measured results from targets.
